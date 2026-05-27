import { Alert, Button, Card, Form, Input, Modal, Space, Table, Typography } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useEffect, useState } from 'react'
import type { DepartmentPayload } from '../api/client'
import { api } from '../api/client'

type Department = { id: string; name: string }

export function DepartmentsPage() {
  const [items, setItems] = useState<Department[]>([])
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const refresh = async () => {
    try {
      const data = await api.get<Department[]>('/public/departments')
      setItems(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить отделы')
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  const handleCreate = async () => {
    try {
      const payload: DepartmentPayload = { name }
      await api.post('/public/departments', payload)
      setName('')
      setCreateOpen(false)
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать отдел')
    }
  }

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Card
        title={
          <Space direction="vertical" size={4}>
            <Typography.Text type="secondary">Отделы</Typography.Text>
            <Typography.Title level={4} style={{ margin: 0 }}>
              Список
            </Typography.Title>
          </Space>
        }
        extra=
          <Space>
            <Button icon={<PlusOutlined />} type="primary" onClick={() => setCreateOpen(true)}>
              Добавить
            </Button>
            <Button onClick={refresh}>Обновить</Button>
          </Space>
      >
        {error && (
          <Alert type="error" message="Ошибка" description={error} showIcon style={{ marginBottom: 12 }} />
        )}
        <Table
          columns={[
            { title: 'ID', dataIndex: 'id', width: 120 },
            { title: 'Название', dataIndex: 'name' },
          ]}
          dataSource={items}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      <Modal
        title="Новый отдел"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form layout="vertical" onFinish={handleCreate}>
          <Form.Item label="Название" required>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Название отдела" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Создать
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  )
}
