<template>
  <span>{{ displayValue }}</span>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from "vue";

interface Props {
  endVal: number;
  duration?: number;
  decimals?: number;
}

const props = withDefaults(defineProps<Props>(), {
  duration: 1.5,
  decimals: 0,
});

const displayValue = ref(0);
let animationFrame: number | null = null;

// 动画函数
function animate(startVal: number, endVal: number, duration: number) {
  const startTime = performance.now();

  function update(currentTime: number) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / (duration * 1000), 1);

    // 使用缓动函数
    const easeOutQuart = 1 - Math.pow(1 - progress, 4);
    const currentValue = startVal + (endVal - startVal) * easeOutQuart;

    displayValue.value = Number(currentValue.toFixed(props.decimals));

    if (progress < 1) {
      animationFrame = requestAnimationFrame(update);
    }
  }

  animationFrame = requestAnimationFrame(update);
}

// 侦听器：监听目标值变化
watch(
  () => props.endVal,
  (newVal, oldVal) => {
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
    }
    animate(oldVal || 0, newVal, props.duration);
  },
);

// 生命周期：挂载时开始动画
onMounted(() => {
  animate(0, props.endVal, props.duration);
});
</script>
