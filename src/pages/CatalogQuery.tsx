import { useState, useEffect } from 'react';
import { Table, Card, Tag, Button, Space, Input, Modal, Descriptions, message } from 'antd';
import { ReloadOutlined, EyeOutlined, ExportOutlined, FolderOpenOutlined } from '@ant-design/icons';
import { catalogApi } from '../services/api';
import type { CatalogImage } from '../mock/data';

export default function CatalogQuery() {
  const [images, setImages] = useState<CatalogImage[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [clientSearch, setClientSearch] = useState('');
  const [detailVisible, setDetailVisible] = useState(false);
  const [contentVisible, setContentVisible] = useState(false);
  const [currentImage, setCurrentImage] = useState<CatalogImage | null>(null);
  const [contents, setContents] = useState<{ path: string; files: number; size: number }[]>([]);

  useEffect(() => { loadImages(); }, [page]);

  const loadImages = async () => {
    setLoading(true);
    const res = await catalogApi.listImages({ clientName: clientSearch, page, pageSize: 15 });
    if (res.code === 0) {
      setImages(res.data.items);
      setTotal(res.data.total);
    }
    setLoading(false);
  };

  const showDetail = async (image: CatalogImage) => {
    const res = await catalogApi.getImageDetail(image.id);
    if (res.code === 0) {
      setCurrentImage(res.data);
      setDetailVisible(true);
    }
  };

  const showContents = async (image: CatalogImage) => {
    const res = await catalogApi.getImageContents(image.id);
    if (res.code === 0) {
      setCurrentImage(image);
      setContents(res.data || []);
      setContentVisible(true);
    }
  };

  const handleExport = () => {
    message.success('Catalog查询结果已导出');
  };

  const formatSize = (kb: number) => {
    if (kb > 1024 * 1024) return `${(kb / 1024 / 1024).toFixed(1)} TB`;
    if (kb > 1024) return `${(kb / 1024).toFixed(1)} GB`;
    return `${kb} KB`;
  };

  const statusMap: Record<string, { color: string; text: string }> = {
    active: { color: 'success', text: '有效' },
    expired: { color: 'default', text: '已过期' },
    suspended: { color: 'warning', text: '已暂停' },
  };

  const columns = [
    { title: '介质ID', dataIndex: 'mediaId', key: 'mediaId', width: 100 },
    { title: '策略', dataIndex: 'policyName', key: 'policyName', ellipsis: true },
    { title: '客户端', dataIndex: 'clientName', key: 'clientName', width: 130 },
    { title: '类型', dataIndex: 'backupType', key: 'backupType', width: 100 },
    { title: '备份时间', dataIndex: 'backupTime', key: 'backupTime', width: 160 },
    { title: '过期时间', dataIndex: 'expiresAt', key: 'expiresAt', width: 160 },
    { title: '大小', dataIndex: 'size', key: 'size', width: 100, render: (v: number) => formatSize(v) },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: (s: string) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text || s}</Tag>,
    },
    {
      title: '操作', key: 'action', width: 160, fixed: 'right' as const,
      render: (_: unknown, record: CatalogImage) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => showDetail(record)}>详情</Button>
          <Button type="link" size="small" icon={<FolderOpenOutlined />} onClick={() => showContents(record)}>内容</Button>
        </Space>
      ),
    },
  ];

  const contentColumns = [
    { title: '路径', dataIndex: 'path', key: 'path' },
    { title: '文件数', dataIndex: 'files', key: 'files', width: 100, render: (v: number) => v.toLocaleString() },
    { title: '大小', dataIndex: 'size', key: 'size', width: 100, render: (v: number) => formatSize(v) },
  ];

  return (
    <div>
      <Card bordered={false}>
        <div className="table-toolbar">
          <Space>
            <Input.Search placeholder="搜索客户端" allowClear onSearch={(v) => { setClientSearch(v); setPage(1); }} style={{ width: 250 }} />
          </Space>
          <Space>
            <Button icon={<ExportOutlined />} onClick={handleExport}>导出</Button>
            <Button icon={<ReloadOutlined />} onClick={loadImages}>刷新</Button>
          </Space>
        </div>
        <Table
          columns={columns}
          dataSource={images}
          rowKey="id"
          loading={loading}
          pagination={{ current: page, pageSize: 15, total, onChange: setPage, showTotal: (t) => `共 ${t} 条` }}
          scroll={{ x: 1200 }}
          size="middle"
        />
      </Card>

      <Modal title={`镜像详情 - ${currentImage?.mediaId}`} open={detailVisible} onCancel={() => setDetailVisible(false)} footer={null} width={650}>
        {currentImage && (
          <Descriptions bordered column={2} size="small">
            <Descriptions.Item label="介质ID">{currentImage.mediaId}</Descriptions.Item>
            <Descriptions.Item label="状态"><Tag color={statusMap[currentImage.status]?.color}>{statusMap[currentImage.status]?.text}</Tag></Descriptions.Item>
            <Descriptions.Item label="策略">{currentImage.policyName}</Descriptions.Item>
            <Descriptions.Item label="客户端">{currentImage.clientName}</Descriptions.Item>
            <Descriptions.Item label="备份类型">{currentImage.backupType}</Descriptions.Item>
            <Descriptions.Item label="存储单元">{currentImage.storageUnit}</Descriptions.Item>
            <Descriptions.Item label="备份时间">{currentImage.backupTime}</Descriptions.Item>
            <Descriptions.Item label="过期时间">{currentImage.expiresAt}</Descriptions.Item>
            <Descriptions.Item label="大小">{formatSize(currentImage.size)}</Descriptions.Item>
            <Descriptions.Item label="文件数">{currentImage.files.toLocaleString()}</Descriptions.Item>
            <Descriptions.Item label="副本号">{currentImage.copyNumber}</Descriptions.Item>
            <Descriptions.Item label="片段号">{currentImage.fragmentNumber}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      <Modal title={`备份内容 - ${currentImage?.mediaId}`} open={contentVisible} onCancel={() => setContentVisible(false)} footer={null} width={700}>
        <Table columns={contentColumns} dataSource={contents} rowKey="path" pagination={false} size="small" />
      </Modal>
    </div>
  );
}
