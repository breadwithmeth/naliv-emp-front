import {
  Alert,
  Button,
  Card,
  Checkbox,
  Form,
  Input,
  Modal,
  Space,
  Table,
  Typography,
} from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useEffect, useState } from 'react'
import type { PositionPayload } from '../api/client'
import { api } from '../api/client'

type Position = {
  id: string
  name: string
  description?: string
  requiresGeolocation?: boolean
  requiresPhoto?: boolean
}

export function PositionsPage() {
  const [items, setItems] = useState<Position[]>([])
  const [form, setForm] = useState<PositionPayload>({
    name: '',
    description: '',
    requiresGeolocation: false,
    requiresPhoto: false,
  })
  const [error, setError] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const refresh = async () => {
    try {
      const data = await api.get<Position[]>('/public/positions')
      setItems(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить должности')
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  const handleCreate = async () => {
    try {
      await api.post('/public/positions', form)
      setForm({ name: '', description: '', requiresGeolocation: false, requiresPhoto: false })
      setCreateOpen(false)
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать должность')
    }
  }

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Card
        title={
          <Space direction="vertical" size={4}>
            <Typography.Text type="secondary">Должности</Typography.Text>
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
            { title: 'Описание', dataIndex: 'description', render: (text?: string) => text || '—' },
            {
              title: 'Geo',
              dataIndex: 'requiresGeolocation',
              width: 80,
              render: (flag: boolean) => (flag ? 'Да' : 'Нет'),
            },
            {
              title: 'Фото',
              dataIndex: 'requiresPhoto',
              width: 80,
              render: (flag: boolean) => (flag ? 'Да' : 'Нет'),
            },
          ]}
          dataSource={items}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      <Modal
        title="Новая должность"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form layout="vertical" onFinish={handleCreate}>
          <Form.Item label="Название" required>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Название должности"
            />
          </Form.Item>
          <Form.Item label="Описание">
            <Input.TextArea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Краткое описание"
              rows={3}
            />
          </Form.Item>
          <Form.Item>
            <Checkbox
              checked={form.requiresGeolocation}
              onChange={(e) => setForm({ ...form, requiresGeolocation: e.target.checked })}
            >
              Требует геолокацию
            </Checkbox>
          </Form.Item>
          <Form.Item>
            <Checkbox
              checked={form.requiresPhoto}
              onChange={(e) => setForm({ ...form, requiresPhoto: e.target.checked })}
            >
              Требует фото
            </Checkbox>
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
