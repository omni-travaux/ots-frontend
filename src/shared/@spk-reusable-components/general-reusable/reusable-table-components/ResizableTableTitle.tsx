import React from 'react'
import { Resizable, type ResizeCallbackData } from 'react-resizable'
import 'react-resizable/css/styles.css'

interface ResizableTableTitleProps extends React.HTMLAttributes<HTMLElement> {
  onResize?: (e: React.SyntheticEvent, data: ResizeCallbackData) => void
  width?: number
}

/**
 * Reusable component for resizable table column headers.
 * Works with Ant Design Table component.
 *
 * @example
 * ```tsx
 * // In your table columns definition:
 * const columns = [
 *   {
 *     title: 'Name',
 *     dataIndex: 'name',
 *     width: columnWidths.name,
 *     onHeaderCell: () => ({
 *       width: columnWidths.name,
 *       onResize: handleResize('name'),
 *     }),
 *   },
 * ]
 *
 * // In your Table component:
 * <Table
 *   columns={columns}
 *   dataSource={data}
 *   components={{
 *     header: {
 *       cell: ResizableTableTitle,
 *     },
 *   }}
 * />
 * ```
 */
const ResizableTableTitle: React.FC<ResizableTableTitleProps> = props => {
  const { onResize, width, ...restProps } = props

  if (!width) {
    return <th {...restProps} />
  }

  return (
    <Resizable
      width={width}
      height={0}
      handle={
        <span
          className="react-resizable-handle"
          onClick={e => {
            e.stopPropagation()
          }}
        />
      }
      onResize={onResize}
      draggableOpts={{ enableUserSelectHack: false }}
    >
      <th {...restProps} />
    </Resizable>
  )
}

export default ResizableTableTitle
