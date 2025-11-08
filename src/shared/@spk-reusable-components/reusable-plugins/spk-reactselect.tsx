import Select, { type Props as SelectProps } from 'react-select'
import React from 'react'

interface SpkSelectProps {
  option: SelectProps['options']
  defaultValue?: SelectProps['value']
  mainClass?: string
  onfunchange?: (value: never) => void
  disabled?: boolean
  getValue?: SelectProps['value']
  clearable?: boolean
  multi?: boolean
  searchable?: boolean
  placeholder?: string
  autofocus?: boolean
  noOptionsmessage?: never
  name?: string
  menuplacement?: never
  classNameprefix?: string
  id?: string
}

const SpkSelect: React.FC<SpkSelectProps> = ({
  option,
  menuplacement,
  id,
  autofocus,
  noOptionsmessage,
  classNameprefix,
  mainClass,
  onfunchange,
  disabled,
  name,
  getValue,
  clearable,
  multi,
  searchable,
  placeholder,
  ...rest
}) => {
  return (
    <>
      <Select
        name={name}
        options={option}
        className={mainClass}
        id={id}
        onChange={onfunchange as SelectProps['onChange']}
        isDisabled={disabled}
        isMulti={multi}
        menuPlacement={menuplacement}
        classNamePrefix={classNameprefix}
        value={getValue}
        isClearable={clearable}
        isSearchable={searchable}
        placeholder={placeholder}
        autoFocus={autofocus}
        noOptionsMessage={noOptionsmessage}
        {...rest}
      />
    </>
  )
}
export default SpkSelect
