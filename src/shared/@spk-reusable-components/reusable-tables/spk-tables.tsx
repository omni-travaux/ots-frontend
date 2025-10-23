import React, { type ChangeEventHandler, Fragment } from 'react'
import { Table } from 'react-bootstrap'

interface HeaderItem {
  title: string | React.ReactNode
  headerClassname?: string
}

interface SpkTablesProps {
  children?: React.ReactNode
  tableClass?: string
  header?: HeaderItem[]
  showCheckbox?: boolean
  onChange?: ChangeEventHandler<HTMLInputElement>
  headerClass?: string
  footchildren?: React.ReactNode
  footerClass?: string
  customCheckClass?: string
  tBodyClass?: string
  headerContent?: string
  checked?: boolean
  inputClass?: string
}

const SpkTables: React.FC<SpkTablesProps> = ({
  children,
  tableClass,
  headerClass,
  header,
  footerClass,
  footchildren,
  headerContent,
  tBodyClass,
  checked,
  showCheckbox = false,
  customCheckClass,
  onChange,
}) => {
  return (
    <Fragment>
      <Table className={tableClass}>
        {headerContent}
        <thead className={headerClass}>
          <tr>
            {showCheckbox && (
              <th className={customCheckClass ?? ''}>
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="checkboxNoLabel02"
                  defaultValue=""
                  checked={checked}
                  aria-label="..."
                  onChange={onChange}
                />
              </th>
            )}
            {header?.map((headerItem, index) => (
              <th key={index} className={headerItem.headerClassname}>
                {headerItem.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={tBodyClass}>{children}</tbody>
        <tfoot className={footerClass}>{footchildren}</tfoot>
      </Table>
    </Fragment>
  )
}

export default SpkTables
