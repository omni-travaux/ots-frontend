import React from 'react'
import DatePicker from 'react-datepicker'
import type { Locale } from 'date-fns'

// Base props without onChange and selectsRange (we'll handle them separately due to discriminated union)
interface SpkDatepickrBaseProps {
  selected?: Date | null
  dateFormat?: string | string[]
  showTimeSelect?: boolean
  timeFormat?: string
  timeIntervals?: number
  minDate?: Date
  maxDate?: Date
  isClearable?: boolean
  placeholderText?: string
  className?: string
  timeInputLabel?: string
  disabled?: boolean
  inline?: boolean
  showTimeInput?: boolean
  showIcon?: boolean
  showTimeSelectOnly?: boolean
  timeCaption?: string
  locale?: string | Locale
  showMonthYearPicker?: boolean
  endDate?: Date | null
  startDate?: Date | null
  showWeekNumbers?: boolean
}

// Discriminated union for selectsRange scenarios
type SpkDatepickrProps = SpkDatepickrBaseProps &
  (
    | {
        selectsRange?: never
        onChange: (
          date: Date | null,
          event?: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>
        ) => void
      }
    | {
        selectsRange: true
        onChange: (
          date: [Date | null, Date | null],
          event?: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>
        ) => void
      }
  )

const SpkDatepickr: React.FC<SpkDatepickrProps> = props => {
  const {
    selected,
    onChange,
    dateFormat = 'dd/MM/yyyy',
    showTimeSelect = false,
    timeFormat = 'HH:mm',
    timeIntervals = 30,
    minDate,
    maxDate,
    timeInputLabel,
    isClearable,
    placeholderText = 'Select a date',
    className = '',
    disabled = false,
    showIcon,
    showTimeSelectOnly,
    showTimeInput,
    locale,
    showWeekNumbers,
    timeCaption,
    inline,
    showMonthYearPicker,
    endDate,
    selectsRange,
    startDate,
    ...restProps
  } = props

  const baseProps = {
    selected,
    startDate,
    dateFormat,
    timeInputLabel,
    showTimeSelect,
    timeFormat,
    timeIntervals,
    showTimeSelectOnly,
    minDate,
    maxDate,
    isClearable,
    placeholderText,
    className,
    endDate,
    disabled,
    showIcon,
    inline,
    showTimeInput,
    timeCaption,
    showMonthYearPicker,
    locale,
    showWeekNumbers,
    ...restProps,
  }

  // Conditionally render based on selectsRange
  if (selectsRange === true) {
    return (
      <DatePicker
        {...baseProps}
        selectsRange={true}
        onChange={
          onChange as (
            date: [Date | null, Date | null],
            event?: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>
          ) => void
        }
      />
    )
  }

  return <DatePicker {...baseProps} onChange={onChange} />
}

export default SpkDatepickr
