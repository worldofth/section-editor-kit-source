import { Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { useHistory } from '@/contexts/HistoryContext'
import { editorStrings } from '@/strings/editor'

function formatRelativeTime(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000)
  if (seconds < 5) return editorStrings.justNow
  if (seconds < 60) return editorStrings.secondsAgo(seconds)
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return editorStrings.minutesAgo(minutes)
  const hours = Math.floor(minutes / 60)
  return editorStrings.hoursAgo(hours)
}

export function HistoryPanel() {
  const { entries, pointer, goToEntry } = useHistory()

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={editorStrings.historyAria}
        >
          <Clock className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-0">
        {entries.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground text-center">{editorStrings.noChangesYet}</p>
        ) : (
          <div className="max-h-64 overflow-y-auto">
            {[...entries].reverse().map((entry, reverseIndex) => {
              const actualIndex = entries.length - 1 - reverseIndex
              const isCurrent = actualIndex === pointer
              return (
                <button
                  key={actualIndex}
                  type="button"
                  className={cn(
                    'w-full text-left px-3 py-2 text-sm hover:bg-accent transition-colors border-b last:border-b-0',
                    isCurrent && 'bg-accent font-medium',
                    actualIndex > pointer && 'text-muted-foreground'
                  )}
                  onClick={() => goToEntry(actualIndex)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">{entry.description}</span>
                    <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
                      {formatRelativeTime(entry.timestamp)}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
