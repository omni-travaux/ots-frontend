import React from 'react'
import ReactApexChart from 'react-apexcharts'

type AnyProps = Record<string, unknown>

const ResolvedApexChart: React.ComponentType<any> = (
  ReactApexChart as unknown as { default?: React.ComponentType<any> }
).default
  ? (ReactApexChart as unknown as { default: React.ComponentType<any> }).default
  : (ReactApexChart as unknown as React.ComponentType<any>)

const ApexChart: React.FC<AnyProps> = props => <ResolvedApexChart {...props} />

export default ApexChart
