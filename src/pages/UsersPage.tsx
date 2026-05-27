import type { ColumnsType } from 'antd/es/table'
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Drawer,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd'
import { MoreOutlined, PlusOutlined } from '@ant-design/icons'
import { useEffect, useMemo, useState } from 'react'
import type { PresencePayload, UserPayload } from '../api/client'
import { api } from '../api/client'

const apiPaths = {
  users: '/public/users',
  user: (id: string) => `/public/users/${id}`,
  role: (id: string) => `/public/users/${id}/role`,
  activate: (id: string) => `/public/users/${id}/activate`,
  deactivate: (id: string) => `/public/users/${id}/deactivate`,
  presence: (id: string) => `/public/users/${id}/presence`,
  team: (id: string) => `/public/users/${id}/team`,
  department: (id: string) => `/public/users/${id}/department`,
  position: (id: string) => `/public/users/${id}/position`,
  tracker: (id: string) => `/public/users/${id}/tracker`,
  shiftsStart: (id: string) => `/public/users/${id}/shifts/start`,
  shiftsStop: (id: string) => `/public/users/${id}/shifts/stop`,
  shiftsList: (id: string) => `/public/users/${id}/shifts`,
}

type User = {
  id: string
  keycloakId?: string
  email?: string
  username?: string
  name?: string
  role?: string
  isActive?: boolean
  teamId?: string
  departmentId?: string
  positionId?: string
  trackerTid?: string
  Team?: { id: string; name: string }
  Department?: { id: string; name: string }
  Position?: { id: string; name: string }
  Tracker?: { id: string; tid: string }
  Presence?: { status: PresencePayload['status'] }
}

type Shift = {
  id: string
  startedAt?: string
  finishedAt?: string | null
}

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [shifts, setShifts] = useState<Shift[]>([])
  const [selectedUserId, setSelectedUserId] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [actionOpen, setActionOpen] = useState(false)
  const [assignForm, setAssignForm] = useState({
    teamId: '',
    departmentId: '',
    positionId: '',
    trackerTid: '',
    role: '',
    presence: 'ONLINE' as PresencePayload['status'],
  })

  const [createForm] = Form.useForm<UserPayload>()

  const selectedUser = useMemo(
    () => users.find((u) => u.id === selectedUserId),
    [users, selectedUserId],
  )

  useEffect(() => {
    refresh()
  }, [])

  const refresh = async () => {
    try {
      setLoading(true)
      const data = await api.get<User[]>(apiPaths.users)
      setUsers(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить пользователей')
    } finally {
      setLoading(false)
    }
  }

  const loadShifts = async (userId: string) => {
    try {
      const data = await api.get<Shift[]>(apiPaths.shiftsList(userId))
      setShifts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить смены')
    }
  }

  const handleCreate = async (values: UserPayload) => {
    try {
      await api.post(apiPaths.users, values)
      createForm.resetFields()
      setCreateOpen(false)
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать пользователя')
    }
  }

  const handleAssign = async (id: string, field: 'team' | 'department' | 'position' | 'tracker' | 'role') => {
    try {
      const payloadMap = {
        team: { teamId: assignForm.teamId },
        department: { departmentId: assignForm.departmentId },
        position: { positionId: assignForm.positionId },
        tracker: { tid: assignForm.trackerTid },
        role: { role: assignForm.role },
      }
      const pathMap = {
        team: apiPaths.team(id),
        department: apiPaths.department(id),
        position: apiPaths.position(id),
        tracker: apiPaths.tracker(id),
        role: apiPaths.role(id),
      }
      await api.patch(pathMap[field], payloadMap[field])
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось обновить данные')
    }
  }

  const handlePresence = async (id: string) => {
    try {
      await api.patch(apiPaths.presence(id), { status: assignForm.presence })
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось обновить статус')
    }
  }

  const handleActivation = async (id: string, action: 'activate' | 'deactivate') => {
    try {
      const path = action === 'activate' ? apiPaths.activate(id) : apiPaths.deactivate(id)
      await api.patch(path)
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось изменить статус')
    }
  }

  const handleShift = async (id: string, action: 'start' | 'stop') => {
    try {
      const path = action === 'start' ? apiPaths.shiftsStart(id) : apiPaths.shiftsStop(id)
      await api.post(path)
      await loadShifts(id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось обновить смену')
    }
  }

  const columns: ColumnsType<User> = [
    {
      title: 'Имя',
      dataIndex: 'name',
      render: (_, record) => record.name || record.username || record.email || record.id,
    },
    { title: 'Email', dataIndex: 'email', render: (v) => v || '—' },
    { title: 'Роль', dataIndex: 'role', render: (v) => v || '—' },
    {
      title: 'Статус',
      dataIndex: 'Presence',
      render: (_, record) => <Tag>{record.Presence?.status || '—'}</Tag>,
    },
    {
      title: 'Активен',
      dataIndex: 'isActive',
      render: (v) => <Tag color={v ? 'green' : 'default'}>{v ? 'Да' : 'Нет'}</Tag>,
    },
    { title: 'Команда', dataIndex: 'Team', render: (_, r) => r.Team?.name || r.teamId || '—' },
    {
      title: 'Отдел',
      dataIndex: 'Department',
      render: (_, r) => r.Department?.name || r.departmentId || '—',
    },
    {
      title: 'Должность',
      dataIndex: 'Position',
      render: (_, r) => r.Position?.name || r.positionId || '—',
    },
    { title: 'Трекер', dataIndex: 'Tracker', render: (_, r) => r.Tracker?.tid || r.trackerTid || '—' },
    {
      title: '',
      render: (_, record) => (
        <Button
          icon={<MoreOutlined />}
          type={selectedUserId === record.id ? 'primary' : 'text'}
          shape="circle"
          onClick={() => {
            setSelectedUserId(record.id)
            setAssignForm({
              teamId: record.Team?.id || record.teamId || '',
              departmentId: record.Department?.id || record.departmentId || '',
              positionId: record.Position?.id || record.positionId || '',
              trackerTid: record.Tracker?.tid || record.trackerTid || '',
              role: record.role || '',
              presence: record.Presence?.status || assignForm.presence,
            })
            loadShifts(record.id)
            setActionOpen(true)
          }}
        />
      ),
    },
  ]

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Card
        title={
          <Space direction="vertical" size={4}>
            <Typography.Text type="secondary">Пользователи</Typography.Text>
            <Typography.Title level={4} style={{ margin: 0 }}>
              Список и действия
            </Typography.Title>
          </Space>
        }
        extra={
          <Space>
            <Button icon={<PlusOutlined />} type="primary" onClick={() => setCreateOpen(true)}>
              Добавить
            </Button>
            <Button onClick={refresh} loading={loading} type="default">
              Обновить
            </Button>
          </Space>
        }
      >
        {error && (
          <Alert
            type="error"
            message="Ошибка"
            description={error}
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        <Table
          style={{ marginTop: 16 }}
          columns={columns}
          dataSource={users}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          loading={loading}
          rowClassName={(record) => (selectedUserId === record.id ? 'row-active' : '')}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      <Modal
        title="Создать пользователя"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          layout="vertical"
          form={createForm}
          onFinish={handleCreate}
          initialValues={{ requireOtp: true }}
        >
          <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="name@example.com" />
          </Form.Item>
          <Form.Item label="Пароль" name="password" rules={[{ required: true }]}> 
            <Input.Password placeholder="Минимум 6 символов" />
          </Form.Item>
          <Form.Item label="Username" name="username"> 
            <Input />
          </Form.Item>
          <Form.Item label="Имя" name="name"> 
            <Input />
          </Form.Item>
          <Form.Item label="Роль" name="role"> 
            <Input placeholder="ADMIN / SUPERVISOR / ..." />
          </Form.Item>
          <Form.Item name="requireOtp" valuePropName="checked">
            <Checkbox>Требовать настройку OTP</Checkbox>
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Создать
          </Button>
        </Form>
      </Modal>

      <Drawer
        title={selectedUser ? selectedUser.name || selectedUser.username || selectedUser.email : 'Действия'}
        placement="right"
        width={400}
        open={actionOpen}
        onClose={() => setActionOpen(false)}
        destroyOnClose
      >
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <Form layout="vertical">
            <Form.Item label="Team ID">
              <Input
                value={assignForm.teamId}
                onChange={(e) => setAssignForm({ ...assignForm, teamId: e.target.value })}
              />
            </Form.Item>
            <Form.Item label="Department ID">
              <Input
                value={assignForm.departmentId}
                onChange={(e) => setAssignForm({ ...assignForm, departmentId: e.target.value })}
              />
            </Form.Item>
            <Form.Item label="Position ID">
              <Input
                value={assignForm.positionId}
                onChange={(e) => setAssignForm({ ...assignForm, positionId: e.target.value })}
              />
            </Form.Item>
            <Form.Item label="Tracker TID">
              <Input
                value={assignForm.trackerTid}
                onChange={(e) => setAssignForm({ ...assignForm, trackerTid: e.target.value })}
              />
            </Form.Item>
            <Form.Item label="Роль">
              <Input
                value={assignForm.role}
                onChange={(e) => setAssignForm({ ...assignForm, role: e.target.value })}
              />
            </Form.Item>
            <Form.Item label="Статус присутствия">
              <Select
                value={assignForm.presence}
                onChange={(val) => setAssignForm({ ...assignForm, presence: val })}
                options={[
                  { value: 'ONLINE', label: 'ONLINE' },
                  { value: 'OFFLINE', label: 'OFFLINE' },
                  { value: 'IDLE', label: 'IDLE' },
                ]}
              />
            </Form.Item>
            <Space wrap>
              <Button disabled={!selectedUserId} onClick={() => handleAssign(selectedUserId, 'team')}>
                Поставить команду
              </Button>
              <Button disabled={!selectedUserId} onClick={() => handleAssign(selectedUserId, 'department')}>
                Поставить департамент
              </Button>
              <Button disabled={!selectedUserId} onClick={() => handleAssign(selectedUserId, 'position')}>
                Поставить должность
              </Button>
              <Button disabled={!selectedUserId} onClick={() => handleAssign(selectedUserId, 'tracker')}>
                Трекер
              </Button>
              <Button disabled={!selectedUserId} onClick={() => handleAssign(selectedUserId, 'role')}>
                Роль
              </Button>
              <Button disabled={!selectedUserId} onClick={() => handlePresence(selectedUserId)}>
                Обновить статус
              </Button>
            </Space>
          </Form>

          <Space wrap>
            <Button
              disabled={!selectedUserId}
              onClick={() => handleActivation(selectedUserId, 'activate')}
              type="primary"
            >
              Активировать
            </Button>
            <Button disabled={!selectedUserId} danger onClick={() => handleActivation(selectedUserId, 'deactivate')}>
              Деактивировать
            </Button>
          </Space>

          <Space wrap>
            <Button disabled={!selectedUserId} onClick={() => handleShift(selectedUserId, 'start')}>
              Старт смены
            </Button>
            <Button disabled={!selectedUserId} onClick={() => handleShift(selectedUserId, 'stop')}>
              Стоп смены
            </Button>
          </Space>
        </Space>
      </Drawer>

      {selectedUser && (
        <Card
          title={
            <Space direction="vertical" size={2}>
              <Typography.Text type="secondary">Смены</Typography.Text>
              <Typography.Title level={5} style={{ margin: 0 }}>
                {selectedUser.name || selectedUser.username || selectedUser.id}
              </Typography.Title>
            </Space>
          }
          extra={<Button onClick={() => loadShifts(selectedUser.id)}>Обновить смены</Button>}
        >
          <Table
            size="small"
            columns={[
              { title: 'ID', dataIndex: 'id' },
              { title: 'Начало', dataIndex: 'startedAt', render: (v) => v || '—' },
              { title: 'Окончание', dataIndex: 'finishedAt', render: (v) => v || '—' },
            ]}
            dataSource={shifts}
            rowKey="id"
            pagination={false}
          />
        </Card>
      )}
    </Space>
  )
}
