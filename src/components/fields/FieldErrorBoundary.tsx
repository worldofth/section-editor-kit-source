import { Component, type ReactNode, type ErrorInfo } from 'react'
import { AlertCircle } from 'lucide-react'
import { fieldsStrings } from '@/strings/fields'

interface Props {
  fieldType: string
  fieldLabel: string
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class FieldErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[FieldErrorBoundary] ${this.props.fieldType} field "${this.props.fieldLabel}" crashed:`, error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-md border border-destructive/50 bg-destructive/5 p-3 text-sm">
          <p className="flex items-center gap-1.5 font-medium text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {fieldsStrings.fieldFailedToRender(this.props.fieldLabel || this.props.fieldType)}
          </p>
          {this.state.error && (
            <p className="mt-1 text-xs text-muted-foreground">{this.state.error.message}</p>
          )}
        </div>
      )
    }

    return this.props.children
  }
}
