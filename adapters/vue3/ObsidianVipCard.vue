<!--
  ai-ui-kb Reference Component: Vue 3 + Tailwind CSS + Headless Adapter
  Canonical native source: ../../components/h5-cards/06-obsidian-gold-vip.html
  Demonstrates how any native H5 card translates cleanly into Vue 3 SFC with zero visual loss.
-->
<script setup lang="ts">
import { ref } from 'vue';
import { useTactilePress, useTiltShimmer } from './composables';

interface Props {
  tierLabel?: string;
  tierName?: string;
  memberName?: string;
  cardNumber?: string;
  validThru?: string;
  inviteCode?: string;
  perks?: string[];
}

withDefaults(defineProps<Props>(), {
  tierLabel: 'OBSIDIAN BLACK TIER',
  tierName: 'BLACK RESERVE',
  memberName: 'ZHONG LIZHI',
  cardNumber: '8804 · 3907 · 2026',
  validThru: '12 / 29',
  inviteCode: 'AIUI-8804',
  perks: () => ['无限算力优先', '机场贵宾厅', '1v1 礼宾'],
});

const tiltRef = ref<HTMLElement | null>(null);
const btnRef = ref<HTMLElement | null>(null);
const flipped = ref(false);
const showBack = ref(false);
const flipDeg = ref('0deg');
const flipEase = ref<'out' | 'in' | 'instant'>('in');
let flipTimer: ReturnType<typeof setTimeout> | undefined;

useTiltShimmer(tiltRef, { maxDeg: 8, idleSheen: 0.45, activeSheen: 1 });
const { isPressed } = useTactilePress(btnRef);

const toggleFlip = () => {
  flipped.value = !flipped.value;
  clearTimeout(flipTimer);
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    showBack.value = flipped.value;
    flipEase.value = 'instant';
    flipDeg.value = '0deg';
    return;
  }
  flipEase.value = 'in';
  flipDeg.value = flipped.value ? '90deg' : '-90deg';
  flipTimer = setTimeout(() => {
    showBack.value = flipped.value;
    flipEase.value = 'instant';
    flipDeg.value = flipped.value ? '-90deg' : '90deg';
    requestAnimationFrame(() => {
      flipEase.value = 'out';
      flipDeg.value = '0deg';
    });
  }, 230);
};
</script>

<template>
  <div class="w-full max-w-[356px] [perspective:1100px] font-kb-sans">
    <!-- 3D Tilt Stage -->
    <div
      ref="tiltRef"
      class="kb-tilt-shell transition-transform duration-300 ease-kb-spring will-change-transform"
    >
      <div
        class="relative min-h-[238px] w-full"
        :class="flipEase === 'instant' ? 'transition-none' : flipEase === 'out' ? 'transition-transform duration-[270ms] ease-out' : 'transition-transform duration-[230ms] ease-in'"
        :style="{ transform: `rotateY(${flipDeg})` }"
      >
        <!-- Front Face -->
        <section
          v-show="!showBack"
          aria-label="曜石黑金会员卡正面"
          :aria-hidden="showBack"
          class="kb-obsidian-face flex min-h-[238px] flex-col justify-between overflow-hidden rounded-kb-lg border border-kb-gold/35 p-5 shadow-kb-obsidian"
        >
          <div class="kb-gold-sheen pointer-events-none absolute inset-0 rounded-[inherit]" aria-hidden="true" />

          <div class="relative z-10 flex items-start justify-between">
            <div>
              <p class="font-kb-mono text-[10px] tracking-[0.2em] text-kb-gold-light/70">
                {{ tierLabel }}
              </p>
              <h2 class="kb-gold-foil mt-1 text-xl font-extrabold tracking-wide">
                {{ tierName }}
              </h2>
            </div>
            <span
              class="inline-flex h-7 w-10 items-center justify-center rounded-md border border-kb-gold-light/40 bg-gradient-to-br from-kb-gold-light via-kb-gold to-kb-gold-deep text-[9px] font-bold text-kb-obsidian"
            >
              VIP
            </span>
          </div>

          <div class="relative z-10 my-3">
            <p class="font-kb-mono text-base tracking-[0.16em] text-white/90 tabular-nums">
              {{ cardNumber }}
            </p>
            <div class="mt-3 flex flex-wrap gap-1.5">
              <span
                v-for="perk in perks"
                :key="perk"
                class="rounded-full border border-kb-gold/30 bg-kb-gold/15 px-2.5 py-0.5 text-[11px] text-kb-gold-light"
              >
                {{ perk }}
              </span>
            </div>
          </div>

          <div class="relative z-10 flex items-end justify-between text-xs">
            <div>
              <p class="font-kb-mono text-[9px] tracking-[0.12em] text-white/45">MEMBER</p>
              <p class="font-semibold text-white/90">{{ memberName }}</p>
            </div>
            <div class="text-right">
              <p class="font-kb-mono text-[9px] tracking-[0.12em] text-white/45">VALID THRU</p>
              <p class="kb-gold-foil font-kb-mono font-semibold tabular-nums">{{ validThru }}</p>
            </div>
          </div>
        </section>

        <!-- Back Face -->
        <section
          v-show="showBack"
          aria-label="曜石黑金会员卡背面"
          :aria-hidden="!showBack"
          class="kb-obsidian-face flex min-h-[238px] flex-col justify-between overflow-hidden rounded-kb-lg border border-kb-gold/35 p-5 shadow-kb-obsidian"
        >
          <div class="-mx-5 -mt-5 h-10 border-b border-kb-gold/20 bg-black/75" aria-hidden="true" />
          <div class="relative z-10 my-auto flex items-center justify-between gap-4">
            <p class="text-xs leading-relaxed text-white/75">
              到店出示或在线核验黑卡权益，全年享 0 排队专属通道与双倍积分。
            </p>
            <div class="shrink-0 rounded-kb-sm border border-kb-gold/30 bg-kb-gold/10 px-3 py-2 text-center">
              <p class="font-kb-mono text-[9px] text-white/50">INVITE CODE</p>
              <p class="kb-gold-foil font-kb-mono text-xs font-bold tracking-wider">
                {{ inviteCode }}
              </p>
            </div>
          </div>
          <div class="relative z-10 flex justify-between font-kb-mono text-[10px] text-white/45">
            <span>CONCIERGE · 24/7</span>
            <span class="text-kb-gold/80">VERIFIED PASS</span>
          </div>
        </section>
      </div>
    </div>

    <!-- Tactile Flip Action -->
    <button
      ref="btnRef"
      type="button"
      class="mt-3.5 h-11 w-full rounded-kb-md border border-kb-gold/40 bg-kb-gold/15 text-[13px] font-semibold text-kb-gold-light transition-transform duration-kb-fast ease-kb-spring [-webkit-tap-highlight-color:transparent] [touch-action:manipulation]"
      :class="{ 'scale-[0.97]': isPressed }"
      @click="toggleFlip"
    >
      {{ flipped ? '翻回曜石黑金正面' : '翻转查看专属核验码' }}
    </button>
  </div>
</template>

<style scoped>
.kb-tilt-shell {
  transform-style: preserve-3d;
  transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
}

.kb-tilt-shell.is-tilting {
  transition-duration: 60ms;
  transition-timing-function: linear;
}

.kb-obsidian-face {
  background:
    repeating-linear-gradient(
      115deg,
      rgba(255, 255, 255, 0.018) 0 1px,
      transparent 1px 4px
    ),
    radial-gradient(circle at 86% 14%, rgba(223, 184, 108, 0.22), transparent 46%),
    linear-gradient(145deg, #1b1e28 0%, #0d0f14 55%, #07080b 100%);
}

.kb-gold-sheen {
  opacity: var(--sheen, 0.45);
  background: radial-gradient(
    circle 210px at var(--mx, 78%) var(--my, 18%),
    rgba(250, 232, 190, 0.28),
    rgba(223, 184, 108, 0.08) 42%,
    transparent 72%
  );
  transition: opacity 260ms ease;
}

.kb-gold-foil {
  background: linear-gradient(135deg, #fae8be 0%, #dfb86c 52%, #9e7328 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
</style>
