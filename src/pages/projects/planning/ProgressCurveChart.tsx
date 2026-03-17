import React from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import type { ProgressCurvePointDto } from '@/redux/features/planning/planning.types'

interface ProgressCurveChartProps {
  data: ProgressCurvePointDto[]
}

const ProgressCurveChart: React.FC<ProgressCurveChartProps> = ({ data }) => {
  const options: ApexOptions = {
    chart: {
      type: 'area',
      toolbar: { show: false },
      fontFamily: 'inherit',
      animations: { enabled: false },
    },
    stroke: { curve: 'smooth', width: 2 },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.3, opacityTo: 0.05 } },
    colors: ['#1677ff', '#52c41a'],
    xaxis: {
      categories: data.map(d => d.date),
      tickAmount: Math.min(12, data.length),
      labels: { rotate: -30, style: { fontSize: '11px' } },
    },
    yaxis: {
      min: 0,
      max: 100,
      labels: { formatter: (v: number) => `${v.toFixed(0)}%` },
    },
    tooltip: {
      y: { formatter: (v: number) => `${v.toFixed(1)}%` },
    },
    legend: { position: 'top' },
    grid: { borderColor: '#f0f0f0' },
    dataLabels: { enabled: false },
  }

  const series = [
    { name: 'Avancement prévu', data: data.map(d => d.plannedProgress) },
    { name: 'Avancement réel', data: data.map(d => d.actualProgress) },
  ]

  return (
    <ReactApexChart
      type="area"
      options={options}
      series={series}
      height={260}
    />
  )
}

export default ProgressCurveChart
