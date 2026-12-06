import { summarize } from './summarize.js'
import { TIME_BLOCKS } from '../data/validation.js'

function getBlockStatus(summary, config) {
  if (summary.totalFlights === 0) {
    return 'no_schedule'
  }

  if (summary.validArrivals === 0) {
    return 'no_valid_arrival'
  }

  if (summary.validArrivals < config.minTime) {
    return 'below_threshold'
  }

  return 'eligible'
}

function compareBlocks(a, b) {
  const rateDifference =
    b.delayedFlights * a.validArrivals -
    a.delayedFlights * b.validArrivals

  if (rateDifference !== 0) {
    return rateDifference
  }

  const volumeDifference =
    b.validArrivals - a.validArrivals

  if (volumeDifference !== 0) {
    return volumeDifference
  }

  return a.blockOrder - b.blockOrder
}

export function analyzeTimeBlocks(rows, config) {
  const blocks = TIME_BLOCKS.map((block, blockOrder) => {
    const blockRows = rows.filter(
      (row) =>
        row.DepartureTimeBlockOrder === blockOrder,
    )

    const summary = summarize(blockRows)
    const status = getBlockStatus(summary, config)

    return {
      blockOrder,
      block,
      ...summary,
      status,
      eligible: status === 'eligible',
    }
  })

  const eligibleBlocks = blocks
    .filter((block) => block.eligible)
    .sort(compareBlocks)

  return {
    blocks,
    eligibleCount: eligibleBlocks.length,
    priorityBlock: eligibleBlocks[0] ?? null,
  }
}
