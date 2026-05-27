import { Alert, Button, Card, Form, Input, Modal, Space, Table, Typography } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useEffect, useState } from 'react'
import type { TeamPayload } from '../api/client'
import { api } from '../api/client'

type Team = { id: string; name: string }

export function TeamsPage() {
  const [items, setItems] = useState<Team[]>([])
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const refresh = async () => {
    try {
      const data = await api.get<Team[]>('/public/teams')
      setItems(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить команды')
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  const handleCreate = async () => {
    try {
      const payload: TeamPayload = { name }
      await api.post('/public/teams', payload)
      setName('')
      setCreateOpen(false)
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать команду')
    }
  }

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Card
        title={
          <Space direction="vertical" size={4}>
            <Typography.Text type="secondary">Команды</Typography.Text>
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
        title="Новая команда"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form layout="vertical" onFinish={handleCreate}>
          <Form.Item label="Название" required>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Название команды" />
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
