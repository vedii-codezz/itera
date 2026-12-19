import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Joins class names; a later Tailwind class replaces an earlier one of the same kind. */
export const cn = (...classes) => twMerge(clsx(classes))
