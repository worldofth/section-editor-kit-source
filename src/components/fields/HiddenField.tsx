import type { ComponentType } from 'react'
import type { TextFieldProps } from './types'

/**
 * HiddenField renders nothing. Hidden fields store data but have no visible UI.
 */
export const HiddenField: ComponentType<TextFieldProps> = () => null
