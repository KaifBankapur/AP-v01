import type { ValidComponent } from "solid-js"
import { splitProps } from "solid-js"

import * as SliderPrimitive from "@kobalte/core/slider"
import type { PolymorphicProps } from "@kobalte/core/polymorphic"

import { cn } from "@/lib/utils"

type SliderRootProps<T extends ValidComponent = "div"> = SliderPrimitive.SliderRootProps<T> & {
  class?: string | undefined
}

const Slider = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, SliderRootProps<T>>
) => {
  const [local, others] = splitProps(props as SliderRootProps, ["class"])
  return (
    <SliderPrimitive.Root
      class={cn("relative flex w-full touch-none select-none flex-col items-center", local.class)}
      {...others}
    />
  )
}

type SliderTrackProps<T extends ValidComponent = "div"> = SliderPrimitive.SliderTrackProps<T> & {
  class?: string | undefined
}

const SliderTrack = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, SliderTrackProps<T>>
) => {
  const [local, others] = splitProps(props as SliderTrackProps, ["class"])
  return (
    <SliderPrimitive.Track
      class={cn("relative h-2 w-full grow rounded-full bg-secondary", local.class)}
      {...others}
    />
  )
}

type SliderFillProps<T extends ValidComponent = "div"> = SliderPrimitive.SliderFillProps<T> & {
  class?: string | undefined
}

const SliderFill = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, SliderFillProps<T>>
) => {
  const [local, others] = splitProps(props as SliderFillProps, ["class"])
  return (
    <SliderPrimitive.Fill
      class={cn("absolute h-full rounded-full bg-primary", local.class)}
      {...others}
    />
  )
}

type SliderThumbProps<T extends ValidComponent = "span"> = SliderPrimitive.SliderThumbProps<T> & {
  class?: string | undefined
}

const SliderThumb = <T extends ValidComponent = "span">(
  props: PolymorphicProps<T, SliderThumbProps<T>>
) => {
  const [local, others] = splitProps(props as SliderThumbProps, ["class"])
  return (
    <SliderPrimitive.Thumb
      class={cn(
        "top-1/2 -translate-y-1/2 size-5 rounded-full border-2 border-primary bg-background ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        local.class
      )}
      {...others}
    >
      <SliderPrimitive.Input />
    </SliderPrimitive.Thumb>
  )
}

type SliderValueLabelProps = SliderPrimitive.SliderValueLabelProps & {
  class?: string | undefined
}

const SliderValueLabel = (props: SliderValueLabelProps) => {
  const [local, others] = splitProps(props, ["class"])
  return <SliderPrimitive.ValueLabel class={cn("text-sm", local.class)} {...others} />
}

type SliderLabelProps<T extends ValidComponent = "label"> = SliderPrimitive.SliderLabelProps<T> & {
  class?: string | undefined
}

const SliderLabel = <T extends ValidComponent = "label">(
  props: PolymorphicProps<T, SliderLabelProps<T>>
) => {
  const [local, others] = splitProps(props as SliderLabelProps, ["class"])
  return <SliderPrimitive.Label class={cn("text-sm font-medium", local.class)} {...others} />
}

type SliderDescriptionProps<T extends ValidComponent = "div"> =
  SliderPrimitive.SliderDescriptionProps<T> & {
    class?: string | undefined
  }

const SliderDescription = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, SliderDescriptionProps<T>>
) => {
  const [local, others] = splitProps(props as SliderDescriptionProps, ["class"])
  return (
    <SliderPrimitive.Description
      class={cn("text-sm text-muted-foreground", local.class)}
      {...others}
    />
  )
}

type SliderErrorMessageProps<T extends ValidComponent = "div"> =
  SliderPrimitive.SliderErrorMessageProps<T> & {
    class?: string | undefined
  }

const SliderErrorMessage = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, SliderErrorMessageProps<T>>
) => {
  const [local, others] = splitProps(props as SliderErrorMessageProps, ["class"])
  return (
    <SliderPrimitive.ErrorMessage class={cn("text-sm text-destructive", local.class)} {...others} />
  )
}

export {
  Slider,
  SliderTrack,
  SliderFill,
  SliderThumb,
  SliderValueLabel,
  SliderLabel,
  SliderDescription,
  SliderErrorMessage
}
export type { SliderRootProps, SliderTrackProps, SliderFillProps, SliderThumbProps }
