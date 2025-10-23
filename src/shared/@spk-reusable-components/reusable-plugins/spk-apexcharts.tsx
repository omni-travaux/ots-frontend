import React from 'react'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'

interface ApexchartsComponentProps {
  chartOptions: ApexOptions
  chartSeries: ApexOptions['series']
  height?: string | number
  width?: string | number
  type?: 'line' | 'bar' | 'pie' | 'area' | 'scatter' | 'radar' | 'candlestick'
}

const Spkapexcharts: React.FC<ApexchartsComponentProps> = ({
  chartOptions,
  chartSeries,
  height,
  width,
  type,
}) => {
  return (
    <ReactApexChart
      options={chartOptions}
      series={chartSeries}
      height={height}
      width={width}
      type={type}
    />
  )
}

export default Spkapexcharts
