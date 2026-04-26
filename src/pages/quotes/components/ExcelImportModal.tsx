import React, { useState } from 'react'
import { Modal, Upload, Table, Button, Space, Typography, Alert, Tag, theme } from 'antd'
import { InboxOutlined, CheckCircleOutlined } from '@ant-design/icons'
import * as XLSX from 'xlsx'
import type { QuoteLine } from '@redux/features/quote'

const { Dragger } = Upload
const { Text } = Typography

interface ParsedRow {
  key: number
  lineType: 'SECTION' | 'PRODUCT'
  designation: string
  unit: string
  quantity: number | null
  unitPrice: number | null
}

interface ExcelImportModalProps {
  open: boolean
  onCancel: () => void
  onImport: (lines: QuoteLine[]) => void
  currentLineCount: number
}

function parseSheet(data: (string | number | null | undefined)[][]): ParsedRow[] {
  // Find the header row (contains "DESIGNATION" or similar)
  let headerRowIndex = -1
  for (let i = 0; i < Math.min(data.length, 15); i++) {
    const row = data[i]
    const joined = row.map(c => String(c ?? '').toUpperCase()).join(' ')
    if (joined.includes('DESIGN') || joined.includes('DÉSIGN')) {
      headerRowIndex = i
      break
    }
  }

  const dataRows = headerRowIndex >= 0 ? data.slice(headerRowIndex + 1) : data

  const result: ParsedRow[] = []
  let keyCounter = Date.now()

  for (const row of dataRows) {
    const colA = row[0]
    const colB = row[1]
    const colC = row[2]
    const colD = row[3]
    const colE = row[4]

    // Skip completely empty rows
    if (!colA && !colB && !colC && !colD) continue

    // Skip totals/summary rows
    const colAStr = String(colA ?? '').toUpperCase()
    if (
      colAStr.includes('TOTAL') ||
      colAStr.includes('TVA') ||
      colAStr.includes('TTC') ||
      colAStr.includes('ARRÊT')
    )
      continue

    const isSection = colA && typeof colA === 'string' && isNaN(Number(colA)) && !colB && !colD

    if (isSection) {
      result.push({
        key: keyCounter++,
        lineType: 'SECTION',
        designation: String(colA).trim(),
        unit: '',
        quantity: null,
        unitPrice: null,
      })
    } else {
      const designation = String(colB ?? colA ?? '').trim()
      if (!designation) continue
      result.push({
        key: keyCounter++,
        lineType: 'PRODUCT',
        designation,
        unit: String(colC ?? '').trim(),
        quantity: colD != null && !isNaN(Number(colD)) ? Number(colD) : null,
        unitPrice: colE != null && !isNaN(Number(colE)) ? Number(colE) : null,
      })
    }
  }

  return result
}

const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
  open,
  onCancel,
  onImport,
  currentLineCount,
}) => {
  const { token } = theme.useToken()
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([])
  const [fileName, setFileName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleFile = (file: File) => {
    setError(null)
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = e => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const wb = XLSX.read(data, { type: 'array' })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json<(string | number | null)[]>(ws, {
          header: 1,
          defval: null,
        })
        const parsed = parseSheet(rows)
        if (parsed.length === 0) {
          setError('Aucune ligne détectée. Vérifiez le format du fichier.')
        }
        setParsedRows(parsed)
      } catch {
        setError("Impossible de lire le fichier. Vérifiez qu'il s'agit d'un fichier Excel valide.")
      }
    }
    reader.readAsArrayBuffer(file)
    return false // prevent auto-upload
  }

  const handleImport = () => {
    const newLines: QuoteLine[] = parsedRows.map((row, idx) => ({
      id: Date.now() + idx,
      lineOrder: currentLineCount + idx,
      lineType: row.lineType,
      product: {
        designation: row.designation,
        quantity: row.lineType === 'SECTION' ? '1' : String(row.quantity ?? 1),
        unitLabel: row.unit || (row.lineType === 'SECTION' ? '' : 'u'),
        unitPrice: row.unitPrice != null ? String(row.unitPrice) : '0',
        discountRate: null,
        discountAmount: null,
      },
      lineTotal:
        row.lineType === 'SECTION' ? '0' : ((row.quantity ?? 1) * (row.unitPrice ?? 0)).toFixed(2),
      metadata: null,
    }))
    onImport(newLines)
    setParsedRows([])
    setFileName(null)
  }

  const handleClose = () => {
    setParsedRows([])
    setFileName(null)
    setError(null)
    onCancel()
  }

  const columns = [
    {
      title: 'Type',
      dataIndex: 'lineType',
      width: 90,
      render: (t: string) =>
        t === 'SECTION' ? <Tag color="orange">Section</Tag> : <Tag color="blue">Produit</Tag>,
    },
    {
      title: 'Désignation',
      dataIndex: 'designation',
      render: (v: string, row: ParsedRow) =>
        row.lineType === 'SECTION' ? <Text strong>{v}</Text> : v,
    },
    { title: 'Unité', dataIndex: 'unit', width: 80 },
    {
      title: 'Quantité',
      dataIndex: 'quantity',
      width: 90,
      align: 'right' as const,
      render: (v: number | null) => (v != null ? v : '—'),
    },
    {
      title: 'Prix unitaire',
      dataIndex: 'unitPrice',
      width: 110,
      align: 'right' as const,
      render: (v: number | null) =>
        v != null ? (
          <Text>{v.toLocaleString('fr-FR')} DH</Text>
        ) : (
          <Text type="warning">À remplir</Text>
        ),
    },
    {
      title: 'Total HT',
      key: 'total',
      width: 120,
      align: 'right' as const,
      render: (_: unknown, row: ParsedRow) => {
        if (row.lineType === 'SECTION') return null
        if (row.quantity == null || row.unitPrice == null) return <Text type="secondary">—</Text>
        const total = row.quantity * row.unitPrice
        return <Text strong>{total.toLocaleString('fr-FR')} DH</Text>
      },
    },
  ]

  const sectionCount = parsedRows.filter(r => r.lineType === 'SECTION').length
  const itemCount = parsedRows.filter(r => r.lineType === 'PRODUCT').length

  return (
    <Modal
      title="Importer des lignes depuis Excel"
      open={open}
      onCancel={handleClose}
      width={700}
      destroyOnHidden
      footer={
        parsedRows.length > 0 ? (
          <Space>
            <Button onClick={handleClose}>Annuler</Button>
            <Button type="primary" icon={<CheckCircleOutlined />} onClick={handleImport}>
              Importer {itemCount} ligne{itemCount > 1 ? 's' : ''}
              {sectionCount > 0 ? ` + ${sectionCount} section${sectionCount > 1 ? 's' : ''}` : ''}
            </Button>
          </Space>
        ) : null
      }
    >
      {parsedRows.length === 0 ? (
        <>
          <Dragger
            accept=".xlsx,.xls,.csv"
            showUploadList={false}
            beforeUpload={handleFile}
            style={{ marginBottom: 16 }}
          >
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">Cliquez ou déposez votre fichier Excel ici</p>
            <p className="ant-upload-hint">Formats supportés : .xlsx, .xls, .csv</p>
          </Dragger>
          {error && <Alert type="error" message={error} showIcon />}
        </>
      ) : (
        <>
          <Alert
            type="success"
            showIcon
            message={`Fichier "${fileName ?? ''}" analysé — ${itemCount} ligne${itemCount > 1 ? 's' : ''} et ${sectionCount} section${sectionCount > 1 ? 's' : ''} détectées`}
            style={{ marginBottom: 12 }}
          />
          {parsedRows.some(r => r.lineType === 'PRODUCT' && r.unitPrice == null) && (
            <Alert
              type="warning"
              showIcon
              message="Certains prix n'ont pas été détectés — vérifiez la colonne E (Prix unitaire) de votre fichier."
              style={{ marginBottom: 8 }}
            />
          )}
          <Table
            columns={columns}
            dataSource={parsedRows}
            rowKey="key"
            size="small"
            pagination={false}
            scroll={{ y: 350 }}
            onRow={row => ({
              style:
                row.lineType === 'SECTION'
                  ? { background: token.colorPrimaryBg, fontWeight: 600 }
                  : undefined,
            })}
          />
        </>
      )}
    </Modal>
  )
}

export default ExcelImportModal
