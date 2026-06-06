import { useState } from 'react'
import {
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  InputNumber,
  Select,
  Card,
  Descriptions,
  message,
  Input,
} from 'antd'
import {
  InboxOutlined,
  ExportOutlined,
  ImportOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
} from '@ant-design/icons'
import { useAppStore } from '../store/useAppStore'
import type { SparePart, SparePartType } from '../types'

const { Option } = Select

const Inventory = () => {
  const spareParts = useAppStore((state) => state.spareParts)
  const updateSparePart = useAppStore((state) => state.updateSparePart)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isStockModalOpen, setIsStockModalOpen] = useState(false)
  const [viewingPart, setViewingPart] = useState<SparePart | null>(null)
  const [stockType, setStockType] = useState<'in' | 'out'>('in')
  const [editingPart, setEditingPart] = useState<SparePart | null>(null)
  const [form] = Form.useForm()

  const getTypeText = (type: SparePartType) => {
    const typeMap: Record<SparePartType, string> = {
      blade: '叶片',
      gearbox: '齿轮箱',
      converter: '变流器',
      controller: '控制器',
      sensor: '传感器',
      cable: '电缆',
      other: '其他',
    }
    return typeMap[type]
  }

  const getStockStatus = (part: SparePart) => {
    if (part.quantity <= 0) {
      return <Tag color="red">缺货</Tag>
    }
    if (part.quantity < part.safeStock) {
      return <Tag color="orange">库存不足</Tag>
    }
    if (part.quantity < part.safeStock * 1.5) {
      return <Tag color="gold">库存偏低</Tag>
    }
    return <Tag color="green">库存充足</Tag>
  }

  const handleView = (part: SparePart) => {
    setViewingPart(part)
    setIsDetailOpen(true)
  }

  const handleStockIn = (part: SparePart) => {
    setEditingPart(part)
    setStockType('in')
    form.resetFields()
    setIsStockModalOpen(true)
  }

  const handleStockOut = (part: SparePart) => {
    setEditingPart(part)
    setStockType('out')
    form.resetFields()
    setIsStockModalOpen(true)
  }

  const handleStockSubmit = () => {
    form.validateFields().then((values) => {
      if (editingPart) {
        const quantity = values.quantity
        let newQuantity: number
        if (stockType === 'in') {
          newQuantity = editingPart.quantity + quantity
        } else {
          if (quantity > editingPart.quantity) {
            message.error('出库数量不能大于当前库存')
            return
          }
          newQuantity = editingPart.quantity - quantity
        }
        updateSparePart({
          ...editingPart,
          quantity: newQuantity,
          lastUpdated: new Date().toISOString().split('T')[0],
        })
        message.success(`${stockType === 'in' ? '入库' : '出库'}成功`)
        setIsStockModalOpen(false)
      }
    })
  }

  const lowStockCount = spareParts.filter((p) => p.quantity < p.safeStock).length

  const columns = [
    {
      title: '备件名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type: SparePartType) => getTypeText(type),
    },
    {
      title: '型号',
      dataIndex: 'model',
      key: 'model',
      width: 150,
    },
    {
      title: '库存数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 120,
      render: (val: number, record: SparePart) => (
        <span style={{ color: val < record.safeStock ? '#ff4d4f' : 'inherit', fontWeight: val < record.safeStock ? 600 : 400 }}>
          {val} {record.unit}
        </span>
      ),
    },
    {
      title: '安全库存',
      dataIndex: 'safeStock',
      key: 'safeStock',
      width: 120,
      render: (val: number, record: SparePart) => `${val} ${record.unit}`,
    },
    {
      title: '库存状态',
      key: 'status',
      width: 100,
      render: (_: unknown, record: SparePart) => getStockStatus(record),
    },
    {
      title: '库存位置',
      dataIndex: 'location',
      key: 'location',
      width: 120,
    },
    {
      title: '最后更新',
      dataIndex: 'lastUpdated',
      key: 'lastUpdated',
      width: 120,
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      fixed: 'right' as const,
      render: (_: unknown, record: SparePart) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          >
            详情
          </Button>
          <Button
            type="link"
            icon={<ImportOutlined />}
            onClick={() => handleStockIn(record)}
          >
            入库
          </Button>
          <Button
            type="link"
            danger={record.quantity === 0}
            icon={<ExportOutlined />}
            onClick={() => handleStockOut(record)}
            disabled={record.quantity === 0}
          >
            出库
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card
        title="备件库存管理"
        extra={
          <Space>
            {lowStockCount > 0 && (
              <Tag color="orange" icon={<ExclamationCircleOutlined />}>
                {lowStockCount} 种备件库存不足
              </Tag>
            )}
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={spareParts}
          rowKey="id"
          scroll={{ x: 1200 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 种备件`,
          }}
        />
      </Card>

      <Modal
        title="备件详情"
        open={isDetailOpen}
        onCancel={() => setIsDetailOpen(false)}
        footer={null}
        width={700}
        destroyOnClose
      >
        {viewingPart && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="备件名称">
              {viewingPart.name}
            </Descriptions.Item>
            <Descriptions.Item label="类型">
              {getTypeText(viewingPart.type)}
            </Descriptions.Item>
            <Descriptions.Item label="型号">
              {viewingPart.model}
            </Descriptions.Item>
            <Descriptions.Item label="单位">
              {viewingPart.unit}
            </Descriptions.Item>
            <Descriptions.Item label="当前库存">
              <span style={{ color: viewingPart.quantity < viewingPart.safeStock ? '#ff4d4f' : 'inherit' }}>
                {viewingPart.quantity} {viewingPart.unit}
              </span>
            </Descriptions.Item>
            <Descriptions.Item label="安全库存">
              {viewingPart.safeStock} {viewingPart.unit}
            </Descriptions.Item>
            <Descriptions.Item label="库存状态">
              {getStockStatus(viewingPart)}
            </Descriptions.Item>
            <Descriptions.Item label="库存位置">
              {viewingPart.location}
            </Descriptions.Item>
            <Descriptions.Item label="最后更新" span={2}>
              {viewingPart.lastUpdated}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      <Modal
        title={stockType === 'in' ? '备件入库' : '备件出库'}
        open={isStockModalOpen}
        onOk={handleStockSubmit}
        onCancel={() => setIsStockModalOpen(false)}
        width={500}
        destroyOnClose
      >
        {editingPart && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <p><strong>备件名称：</strong>{editingPart.name}</p>
              <p><strong>型号：</strong>{editingPart.model}</p>
              <p><strong>当前库存：</strong>{editingPart.quantity} {editingPart.unit}</p>
            </div>
            <Form form={form} layout="vertical">
              <Form.Item
                name="quantity"
                label={`${stockType === 'in' ? '入库' : '出库'}数量`}
                rules={[
                  { required: true, message: `请输入${stockType === 'in' ? '入库' : '出库'}数量` },
                  { type: 'number', min: 1, message: '数量必须大于0' },
                ]}
              >
                <InputNumber
                  min={1}
                  max={stockType === 'out' ? editingPart.quantity : undefined}
                  style={{ width: '100%' }}
                  addonAfter={editingPart.unit}
                />
              </Form.Item>
              <Form.Item
                name="remark"
                label="备注"
              >
                <Input.TextArea rows={3} placeholder="请输入备注信息" />
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Inventory
