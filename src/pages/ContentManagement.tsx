import { useState, useEffect } from 'react';
import { Card, Table, Tag, Tree, Row, Col, Descriptions, Statistic } from 'antd';
import { FolderOutlined, FileOutlined, DatabaseOutlined } from '@ant-design/icons';
import { catalogApi } from '../services/api';

const treeData = [
  {
    title: 'prod-db-01', key: 'prod-db-01', icon: <FolderOutlined />,
    children: [
      { title: 'POLICY_DB_FULL_DAILY', key: 'db-policy', icon: <FolderOutlined />,
        children: [
          { title: 'Full Backup - 2024-01-15', key: 'db-full-1', icon: <DatabaseOutlined /> },
          { title: 'Incremental - 2024-01-16', key: 'db-incr-1', icon: <DatabaseOutlined /> },
        ],
      },
    ],
  },
  {
    title: 'prod-app-01', key: 'prod-app-01', icon: <FolderOutlined />,
    children: [
      { title: 'POLICY_APP_INCR_HOURLY', key: 'app-policy', icon: <FolderOutlined />,
        children: [
          { title: 'Full Backup - 2024-01-14', key: 'app-full-1', icon: <DatabaseOutlined /> },
          { title: 'Incremental - 2024-01-15', key: 'app-incr-1', icon: <DatabaseOutlined /> },
        ],
      },
    ],
  },
  {
    title: 'file-server-01', key: 'file-server-01', icon: <FolderOutlined />,
    children: [
      { title: 'POLICY_FILE_INCR_DAILY', key: 'file-policy', icon: <FolderOutlined />,
        children: [
          { title: 'Full Backup - 2024-01-13', key: 'file-full-1', icon: <DatabaseOutlined /> },
        ],
      },
    ],
  },
];

export default function ContentManagement() {
  const [stats, setStats] = useState({ totalImages: 0, activeImages: 0, totalSize: 0, clients: 0 });

  useEffect(() => {
    catalogApi.getStats().then((res) => {
      if (res.code === 0) setStats(res.data);
    });
  }, []);

  const formatSize = (kb: number) => {
    if (kb > 1024 * 1024) return `${(kb / 1024 / 1024).toFixed(1)} TB`;
    if (kb > 1024) return `${(kb / 1024).toFixed(1)} GB`;
    return `${kb} KB`;
  };

  const fileTreeData = [
    { title: '/data/backup/', key: 'root', icon: <FolderOutlined />, children: [
      { title: '/data/backup/oracle/', key: 'oracle', icon: <FolderOutlined />, children: [
        { title: 'archivelog_20240115.dbf', key: 'f1', icon: <FileOutlined /> },
        { title: 'full_backup_20240114.dbf', key: 'f2', icon: <FileOutlined /> },
      ]},
      { title: '/data/backup/sql/', key: 'sql', icon: <FolderOutlined />, children: [
        { title: 'master_full_20240115.bak', key: 'f3', icon: <FileOutlined /> },
      ]},
      { title: '/data/backup/filesystem/', key: 'fs', icon: <FolderOutlined />, children: [
        { title: 'incr_20240116_001.tar.gz', key: 'f4', icon: <FileOutlined /> },
        { title: 'full_20240113_001.tar.gz', key: 'f5', icon: <FileOutlined /> },
      ]},
    ]},
  ];

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card bordered={false}><Statistic title="总镜像数" value={stats.totalImages} prefix={<DatabaseOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card bordered={false}><Statistic title="有效镜像" value={stats.activeImages} valueStyle={{ color: '#52c41a' }} /></Card>
        </Col>
        <Col span={6}>
          <Card bordered={false}><Statistic title="总数据量" value={formatSize(stats.totalSize)} /></Card>
        </Col>
        <Col span={6}>
          <Card bordered={false}><Statistic title="客户端数" value={stats.clients} /></Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={10}>
          <Card title="备份内容树" bordered={false}>
            <Tree showIcon defaultExpandAll treeData={treeData} />
          </Card>
        </Col>
        <Col span={14}>
          <Card title="文件列表" bordered={false}>
            <Tree showIcon defaultExpandAll treeData={fileTreeData} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
