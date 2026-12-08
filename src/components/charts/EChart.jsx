import { useEffect, useRef } from 'react'
import { BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { getInstanceByDom, init, use as registerECharts } from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'

registerECharts([BarChart, GridComponent, TooltipComponent, SVGRenderer])

function setChartOption(chart, option) {
  if (!option || Object.keys(option).length === 0) {
    chart.clear()
    return
  }

  const baseOption = option.baseOption ?? option
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const animation = !reduceMotion && (baseOption.animation ?? false)
  const nextOption = option.baseOption
    ? { ...option, baseOption: { ...baseOption, animation } }
    : { ...baseOption, animation }

  chart.setOption(nextOption, { notMerge: true })
}

export default function EChart({ option, onClick, className, ...rest }) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)
  const optionRef = useRef(null)
  const onClickRef = useRef(onClick)

  useEffect(() => {
    onClickRef.current = onClick
  }, [onClick])

  useEffect(() => {
    const container = containerRef.current
    const handleClick = params => onClickRef.current?.(params)
    let active = true

    const fitChart = () => {
      if (!active || !container.clientWidth || !container.clientHeight) return

      const chart = chartRef.current
      if (!chart) {
        const instance = getInstanceByDom(container) ?? init(container, null, { renderer: 'svg' })
        chartRef.current = instance
        instance.on('click', handleClick)
        if (optionRef.current) setChartOption(instance, optionRef.current)
      } else if (
        chart.getWidth() !== container.clientWidth ||
        chart.getHeight() !== container.clientHeight
      ) {
        chart.resize()
      }
    }

    fitChart()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fitChart)
    if (observer) observer.observe(container)
    else window.addEventListener('resize', fitChart)

    return () => {
      active = false
      if (observer) observer.disconnect()
      else window.removeEventListener('resize', fitChart)

      const chart = chartRef.current
      chart?.off('click', handleClick)
      chart?.dispose()
      chartRef.current = null
      optionRef.current = null
    }
  }, [])

  useEffect(() => {
    optionRef.current = option
    if (chartRef.current) setChartOption(chartRef.current, option)
  }, [option])

  return (
    <div
      ref={containerRef}
      className={`w-full min-w-0 ${className || 'h-72'}`}
      {...rest}
    />
  )
}
