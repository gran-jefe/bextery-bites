'use client'

import React from 'react'
import { AlertCircle } from 'lucide-react'
import { MAX_DAYS_AHEAD, TIME_SLOTS, WEEKDAYS, addDays, earliestDay, formatDay, todayInNigeria } from '@/lib/schedule'
import type { BakingRules, NeededTime } from '@/types/store'

interface Props {
  /** Id of the date input, also used to name the error and hint. */
  id: string
  label: string
  day: string
  time: NeededTime
  onDayChange: (day: string) => void
  onTimeChange: (time: NeededTime) => void
  rules: BakingRules
  kind: 'menu' | 'custom'
  /** 0 while settings load: the date can't be limited yet. */
  now: number
  error?: string
}

/** "When do you need it?": a date the bakery can meet, and a part of the day. */
export function NeededFields({ id, label, day, time, onDayChange, onTimeChange, rules, kind, now, error }: Props) {
  const earliest = now ? earliestDay(rules, kind, now) : undefined
  const closed = rules.closedDays.map((d) => `${WEEKDAYS[d]}s`).join(' and ')

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label htmlFor={id} className="block text-xs font-bold text-[#4F4140] mb-1">
          {label}
        </label>
        <input
          id={id}
          type="date"
          value={day}
          min={earliest}
          max={now ? addDays(todayInNigeria(now), MAX_DAYS_AHEAD) : undefined}
          disabled={!now}
          onChange={(e) => onDayChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : `${id}-hint`}
          className={`w-full min-h-[44px] px-3.5 rounded-xl border bg-[#FAF3F1] text-base sm:text-sm text-[#4F4140] disabled:opacity-60 ${
            error ? 'border-[#B42318] ring-1 ring-[#B42318]' : 'border-[#B89B95]'
          }`}
        />
        {error ? (
          <p id={`${id}-error`} className="mt-1 flex items-start gap-1.5 text-xs text-[#B42318]">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-px" aria-hidden="true" />
            {error}
          </p>
        ) : (
          <p id={`${id}-hint`} className="mt-1 text-xs text-[#7A5340]">
            {earliest ? `Earliest: ${formatDay(earliest, now)}.` : 'Checking available dates…'}
            {closed ? ` Closed ${closed}.` : ''}
          </p>
        )}
      </div>

      <fieldset>
        <legend className="block text-xs font-bold text-[#4F4140] mb-1">Time of day *</legend>
        <div className="grid grid-cols-3 gap-2">
          {TIME_SLOTS.map((slot) => (
            <label
              key={slot.value}
              className={`min-h-[44px] px-1 py-1.5 rounded-xl border text-center cursor-pointer transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#BD4935] ${
                time === slot.value
                  ? 'border-[#BD4935] bg-[#FDF3F0]'
                  : 'border-[#B89B95] bg-[#FAF3F1] hover:border-[#BD4935]'
              }`}
            >
              <input
                type="radio"
                name={`${id}-time`}
                value={slot.value}
                checked={time === slot.value}
                onChange={() => onTimeChange(slot.value)}
                className="sr-only"
              />
              <span className="block text-sm font-semibold text-[#4F4140]">{slot.label}</span>
              <span className="block text-xs text-[#7A5340]">{slot.hours}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}
