<template>
  <div class="index-page forthcoming-page">
    <p v-if="upcomingStore.error" class="index-page__error">{{ upcomingStore.error }}</p>

    <div class="index-table" :class="{ 'index-table--has-open': openId }">
      <div class="index-table__head">
        <button type="button" class="index-table__sort" @click="toggleDateSort" aria-label="Sort by date">
          Date
          <span class="index-table__arrows" aria-hidden="true">↑↓</span>
        </button>
        <span class="index-table__col index-table__col--category">Category</span>
        <span class="index-table__col index-table__col--title">Title</span>
        <span class="index-table__col index-table__col--place">
          <span class="index-table__place-label">Place</span>
          <button type="button" class="index-table__filter" :class="{ 'index-table__filter--active': emmaDancingOnly }"
            :aria-pressed="emmaDancingOnly" @click="emmaDancingOnly = !emmaDancingOnly">
            Is Emma dancing
          </button>
        </span>
      </div>

      <div v-for="entry in sortedEntries" :key="entry._id" class="index-row" :class="{
        'index-row--open': openId === entry._id,
        'index-row--dimmed': emmaDancingOnly && !entry.isEmmaDancing,
      }">
        <button type="button" class="index-row__main" @click="toggleRow(entry._id)">
          <span class="index-row__year">{{ formatDate(entry.date) }}</span>
          <span class="index-row__category">{{ labelCategory(entry.category) }}</span>
          <span class="index-row__title">{{ entry.title }}</span>
          <span class="index-row__place">{{ entry.location }}</span>
        </button>

        <div class="index-row__detail-wrap">
          <div class="index-row__detail">
            <div class="index-row__detail-grid">
              <div v-if="hasBlocks(entry.credits)" class="index-row__credits">
                <PortableTextBlocks :blocks="entry.credits" />
              </div>
              <div v-if="hasBlocks(entry.info)" class="index-row__info">
                <PortableTextBlocks :blocks="entry.info" />
              </div>
            </div>

            <div v-if="entry.shows?.length" class="index-row__shows">
              <div v-for="show in entry.shows" :key="show._key || `${show.date}-${show.time}`" class="index-row__show">
                <span v-if="show.date">{{ formatDate(show.date) }}</span>
                <span v-if="show.time">{{ show.time }}</span>
                <a v-if="show.ticketLink" class="index-row__ticket" :href="show.ticketLink" target="_blank"
                  rel="noopener noreferrer" @click.stop>
                  tickets
                </a>
              </div>
            </div>

            <a v-if="entry.link" class="index-row__more" :href="entry.link" target="_blank" rel="noopener noreferrer"
              @click.stop>
              more info
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useNuxtApp } from "#app";
import { useUpcomingStore } from "~/stores/upcoming";
import PortableTextBlocks from "~/components/PortableTextBlocks.vue";

definePageMeta({
  path: "/forthcoming",
  key: "forthcoming-list",
});

useSeoMeta({
  title: "Forthcoming",
  ogTitle: "Emma Portner - Forthcoming",
  twitterTitle: "Emma Portner - Forthcoming",
});

const upcomingStore = useUpcomingStore(useNuxtApp().$pinia);
const openId = ref(null);
const dateSort = ref("asc");
const emmaDancingOnly = ref(false);

const sortedEntries = computed(() => {
  const list = [...(upcomingStore.entries || [])];
  const dir = dateSort.value === "asc" ? 1 : -1;
  list.sort((a, b) => {
    const ay = a.date || "";
    const by = b.date || "";
    if (ay === by) return 0;
    return ay < by ? -dir : dir;
  });
  return list;
});

function formatDate(date) {
  if (!date) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (match) return `${match[3]}.${match[2]}.${match[1]}`;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${day}.${month}.${d.getFullYear()}`;
}

function labelCategory(value) {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function hasBlocks(blocks) {
  return Array.isArray(blocks) && blocks.length > 0;
}

function toggleDateSort() {
  dateSort.value = dateSort.value === "desc" ? "asc" : "desc";
}

function toggleRow(id) {
  openId.value = openId.value === id ? null : id;
}

onMounted(async () => {
  document.documentElement.classList.add("index-route");
  document.body.classList.add("index-route");
  try {
    await upcomingStore.fetchAll();
  } catch {
    /* error shown via store */
  }
});

onUnmounted(() => {
  document.documentElement.classList.remove("index-route");
  document.body.classList.remove("index-route");
});
</script>

<style scoped>
.index-page {
  min-height: 100%;
  padding: 76px 20px 48px;
  color: #000;
}

.index-page__error {
  margin-bottom: 10px;
}

.index-table__head {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  align-items: end;
  padding-bottom: 5px;
  margin-bottom: 5px;
  border-bottom: 1px solid #000;
}

.index-table__col--place {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.5em;
}

.index-table__filter {
  margin: 0;
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  opacity: 0.3;
  transition: opacity 0.35s ease;
}

.index-table__filter--active {
  opacity: 1;
}

.index-table__sort {
  display: inline-flex;
  align-items: baseline;
  margin: 0;
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.index-table__arrows {
  font-size: 0.75em;
  letter-spacing: -0.05em;
}

.index-row {
  color: #000;
  opacity: 1;
  transition:
    opacity 0.5s ease,
    color 0.3s ease,
    border-color 0.3s ease;
}

.index-table--has-open .index-row {
  opacity: 0.3;
}

.index-table--has-open .index-row--open {
  opacity: 1;
}

.index-row--dimmed {
  color: #b2b2b2;
}

.index-table--has-open .index-row--dimmed {
  opacity: 0.25;
}

.index-row__main {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  align-items: start;
  column-gap: 0.5em;
  row-gap: 0;
  width: 100%;
  min-height: 1.15em;
  margin: 0;
  padding: 0.12em 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  line-height: 1.15;
  text-align: left;
  cursor: pointer;
}

.index-row__title,
.index-row__category,
.index-row__place {
  overflow-wrap: anywhere;
  word-break: break-word;
}

.index-row__main:focus {
  outline: none;
}

.index-row__detail-wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.4s ease;
}

.index-row--open .index-row__detail-wrap {
  grid-template-rows: 1fr;
}

.index-row__detail {
  overflow: hidden;
  min-height: 0;
  padding: 0;
  border-top: 1px solid transparent;
  opacity: 0;
  transition:
    padding 0.4s ease,
    border-color 0.3s ease,
    opacity 0.3s ease;
}

.index-row--open .index-row__detail {
  padding: 0.55em 0 0.9em;
  border-top-color: currentColor;
  opacity: 1;
}

.index-row__detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.index-row__shows {
  margin-top: 0.75em;
}

.index-row__show {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5em;
}

.index-row__ticket,
.index-row__more {
  display: inline-block;
  color: inherit;
  text-underline-offset: 2px;
}

.index-row__more {
  margin-top: 0.75em;
}

@media (max-width: 768px) {
  .index-page {
    padding: 75px 20px 40px;
  }

  .index-table {
    display: grid;
    grid-template-columns: 1fr 2fr auto;
  }

  .index-table__head,
  .index-row {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
  }

  .index-table__sort {
    grid-column: 1;
    grid-row: 1;
  }

  .index-table__col--title {
    grid-column: 2;
    grid-row: 1;
  }

  .index-table__col--category {
    display: none;
  }

  .index-table__col--place {
    grid-column: 3;
    grid-row: 1;
    justify-content: flex-end;
  }

  .index-table__place-label {
    display: none;
  }

  .index-row__main {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
  }

  .index-row__year {
    grid-column: 1;
  }

  .index-row__title {
    grid-column: 2;
  }

  .index-row__detail-wrap {
    grid-column: 1 / -1;
  }

  .index-row__category,
  .index-row__place {
    display: none;
  }

  .index-row__detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>

<style>
html.index-route,
body.index-route {
  overflow: auto;
  height: auto;
  min-height: 100%;
}

body.index-route .app {
  height: auto;
  min-height: 100%;
}

.app--menu-open .forthcoming-page .index-table__filter {
  opacity: 0;
  pointer-events: none;
}
</style>
