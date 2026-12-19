/** Like the Random preset: 12 values from 1 to 49. Pass `random` to make it repeatable. */
export const randomValues = (random = Math.random) => Array.from({ length: 12 }, () => 1 + Math.floor(random() * 49))
