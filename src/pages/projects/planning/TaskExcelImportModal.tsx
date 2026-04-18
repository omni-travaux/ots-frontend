import React, { useState } from 'react'
import { Modal, Upload, Table, Button, Space, Typography, Alert } from 'antd'
import { InboxOutlined } from '@ant-design/icons'
import * as XLSX from 'xlsx'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(customParseFormat)

const { Dragger } = Upload
const { Text } = Typography

export interface ParsedTaskRow {
  key: number
  name: string
  description?: string
  startDate?: string
  endDate?: string
  responsible?: string
  progress: number
}

interface TaskExcelImportModalProps {
  open: boolean
  onCancel: () => void
  onImport: (tasks: ParsedTaskRow[]) => void
}

function parseDate(val: string | number | null | undefined): string | undefined {
  if (!val) return undefined
  const str = String(val).trim()
  // Try YYYY-MM-DD first
  let d = dayjs(str, 'YYYY-MM-DD', true)
  if (d.isValid()) return d.format('YYYY-MM-DD')
  // Try DD/MM/YYYY
  d = dayjs(str, 'DD/MM/YYYY', true)
  if (d.isValid()) return d.format('YYYY-MM-DD')
  // Excel serial number
  const serial = Number(str)
  if (!isNaN(serial) && serial > 40000) {
    const excelEpoch = new Date(Date.UTC(1899, 11, 30))
    const date = new Date(excelEpoch.getTime() + serial * 86400000)
    return dayjs(date).format('YYYY-MM-DD')
  }
  return undefined
}

function parseSheet(data: (string | number | null | undefined)[][]): ParsedTaskRow[] {
  // Find header row: look for "NOM" or "NAME" in col A
  let headerRowIndex = -1
  for (let i = 0; i < Math.min(data.length, 15); i++) {
    const colA = String(data[i][0] ?? '').toUpperCase()
    if (
      colA.includes('NOM') ||
      colA.includes('NAME') ||
      colA.includes('TÂCHE') ||
      colA.includes('TACHE')
    ) {
      headerRowIndex = i
      break
    }
  }

  const dataRows = headerRowIndex >= 0 ? data.slice(headerRowIndex + 1) : data
  const result: ParsedTaskRow[] = []
  let key = Date.now()

  for (const row of dataRows) {
    const name = String(row[0] ?? '').trim()
    if (!name) continue
    const colAUpper = name.toUpperCase()
    if (colAUpper.includes('TOTAL') || colAUpper.includes('TVA') || colAUpper.includes('TTC'))
      continue

    const description = row[1] ? String(row[1]).trim() : undefined
    const startDate = parseDate(row[2])
    const endDate = parseDate(row[3])
    const responsible = row[4] ? String(row[4]).trim() : undefined
    const progress = Math.min(100, Math.max(0, Number(row[5] ?? 0) || 0))

    result.push({ key: key++, name, description, startDate, endDate, responsible, progress })
  }

  return result
}

const TaskExcelImportModal: React.FC<TaskExcelImportModalProps> = ({
  open,
  onCancel,
  onImport,
}) => {
  const [parsed, setParsed] = useState<ParsedTaskRow[]>([])
  const [fileName, setFileName] = useState<string>('')
  const [warning, setWarning] = useState<string>('')

  const handleFile = (file: File) => {
    setFileName(file.name)
    setParsed([])
    setWarning('')
    const reader = new FileReader()
    reader.onload = e => {
      const data = e.target?.result
      const wb = XLSX.read(data, { type: 'binary' })
      const ws = wb.Sheets[wb.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json<(string | number | null)[]>(ws, { header: 1 })
      const result = parseSheet(rows as (string | number | null | undefined)[][])
      const missingDates = result.filter(r => !r.startDate || !r.endDate).length
      if (missingDates > 0) {
        setWarning(`${missingDates} tâche(s) sans dates — vous pourrez les compléter après import.`)
      }
      setParsed(result)
    }
    reader.readAsBinaryString(file)
    return false // prevent auto-upload
  }

  const handleImport = () => {
    onImport(parsed)
    setParsed([])
    setFileName('')
    setWarning('')
  }

  const columns = [
    { title: 'Nom', dataIndex: 'name', key: 'name', ellipsis: true },
    { title: 'Description', dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: 'Début',
      dataIndex: 'startDate',
      key: 'startDate',
      render: (v: string) => v ?? <Text type="secondary">—</Text>,
    },
    {
      title: 'Fin',
      dataIndex: 'endDate',
      key: 'endDate',
      render: (v: string) => v ?? <Text type="secondary">—</Text>,
    },
    { title: 'Responsable', dataIndex: 'responsible', key: 'responsible' },
    { title: 'Avanc.', dataIndex: 'progress', key: 'progress', render: (v: number) => `${v}%` },
  ]

  return (
    <Modal
      title="Importer des tâches depuis Excel"
      open={open}
      onCancel={() => {
        setParsed([])
        setFileName('')
        setWarning('')
        onCancel()
      }}
      destroyOnHidden
      width={800}
      footer={
        <Space>
          <Button
            onClick={() => {
              setParsed([])
              setFileName('')
              setWarning('')
              onCancel()
            }}
          >
            Annuler
          </Button>
          <Button type="primary" disabled={parsed.length === 0} onClick={handleImport}>
            Importer{' '}
            {parsed.length > 0 ? `(${parsed.length} tâche${parsed.length > 1 ? 's' : ''})` : ''}
          </Button>
        </Space>
      }
    >
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 12 }}
        message="Format attendu"
        description="Colonnes : A=Nom, B=Description, C=Date début (DD/MM/YYYY), D=Date fin, E=Responsable, F=Avancement (0-100)"
      />

      {warning && <Alert type="warning" showIcon message={warning} style={{ marginBottom: 12 }} />}

      {parsed.length === 0 ? (
        <Dragger
          accept=".xlsx,.xls,.csv"
          beforeUpload={handleFile}
          showUploadList={false}
          style={{ marginBottom: 12 }}
        >
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">Cliquez ou glissez un fichier Excel ici</p>
          <p className="ant-upload-hint">.xlsx, .xls, .csv</p>
        </Dragger>
      ) : (
        <>
          <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
            Fichier : {fileName} — {parsed.length} tâche(s) détectée(s)
          </Text>
          <Table
            dataSource={parsed}
            columns={columns}
            size="small"
            pagination={false}
            scroll={{ y: 300 }}
          />
        </>
      )}
    </Modal>
  )
}

export default TaskExcelImportModal
