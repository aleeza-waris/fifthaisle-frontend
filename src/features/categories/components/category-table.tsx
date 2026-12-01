'use client';

import { Button, Space, Table, Tag } from 'antd';
import type { TableProps } from 'antd';
import { Archive, Pencil, RotateCcw } from 'lucide-react';
import type {
  CSSProperties,
  HTMLAttributes,
} from 'react';

import type { Category } from '../types/category';
import { FIFTHAISLE_THEME } from '@/lib/constants/site';

type CategoryTableProps = {
  categories: Category[];
  loading: boolean;
  parentNames: Map<string, string>;
  onEdit: (category: Category) => void;
  onStatusChange: (category: Category) => void;
};

export function CategoryTable({
  categories,
  loading,
  parentNames,
  onEdit,
  onStatusChange,
}: CategoryTableProps) {
  const columns: TableProps<Category>['columns'] = [
    {
      title: 'Category',
      dataIndex: 'name',
      key: 'name',
      render: (_value, category) => (
        <div>
          <p className="font-semibold text-[var(--fifthaisle-charcoal)]">{category.name}</p>
          <p className="text-xs text-[var(--fifthaisle-muted)]">/{category.slug}</p>
        </div>
      ),
    },
    {
      title: 'Parent',
      dataIndex: 'parentId',
      key: 'parentId',
      render: (parentId: string | null) =>
        parentId ? parentNames.get(parentId) ?? 'Unknown parent' : 'Top level',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: Category['status']) =>
        status === 'active'
          ? <Tag color="green">Active</Tag>
          : <Tag color="default">Archived</Tag>,
    },
    {
      title: 'Sort',
      dataIndex: 'sortOrder',
      key: 'sortOrder',
      width: 80,
      align: 'right',
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 210,
      render: (_value, category) => (
        <Space size={4} wrap>
          <Button
            type="text"
            size="small"
            aria-label={`Edit ${category.name}`}
            icon={<Pencil size={16} />}
            onClick={() => onEdit(category)}
          >
            Edit
          </Button>
          <Button
            type="text"
            size="small"
            danger={category.status === 'active'}
            aria-label={
              category.status === 'active'
                ? `Archive ${category.name}`
                : `Restore ${category.name}`
            }
            icon={
              category.status === 'active'
                ? <Archive size={16} />
                : <RotateCcw size={16} />
            }
            onClick={() => onStatusChange(category)}
          >
            {category.status === 'active' ? 'Archive' : 'Restore'}
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div
      className="overflow-hidden rounded-xl border"
      style={{ borderColor: FIFTHAISLE_THEME.border, backgroundColor: FIFTHAISLE_THEME.white }}
    >
      <Table
        rowKey="id"
        columns={columns}
        dataSource={categories}
        loading={loading}
        pagination={false}
        scroll={{ x: 700 }}
        locale={{ emptyText: 'No categories match these filters.' }}
        style={{
          '--ant-table-header-bg': FIFTHAISLE_THEME.warmCream,
          '--ant-table-border-color': FIFTHAISLE_THEME.border,
        } as CSSProperties}
        components={{
          header: {
            cell: ({ children, ...props }: HTMLAttributes<HTMLTableCellElement>) => (
              <th
                {...props}
                style={{
                  ...props.style,
                  backgroundColor: FIFTHAISLE_THEME.warmCream,
                  color: FIFTHAISLE_THEME.charcoal,
                  borderBottomColor: FIFTHAISLE_THEME.border,
                  fontWeight: 700,
                }}
              >
                {children}
              </th>
            ),
          },
          body: {
            row: ({ children, ...props }: HTMLAttributes<HTMLTableRowElement>) => (
              <tr
                {...props}
                style={{
                  ...props.style,
                  backgroundColor: FIFTHAISLE_THEME.white,
                  borderBottomColor: FIFTHAISLE_THEME.border,
                }}
              >
                {children}
              </tr>
            ),
            cell: ({ children, ...props }: HTMLAttributes<HTMLTableCellElement>) => (
              <td
                {...props}
                style={{
                  ...props.style,
                  backgroundColor: FIFTHAISLE_THEME.white,
                  borderBottomColor: FIFTHAISLE_THEME.border,
                }}
              >
                {children}
              </td>
            ),
          },
        }}
      />
    </div>
  );
}
