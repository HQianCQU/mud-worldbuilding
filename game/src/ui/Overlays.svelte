<script lang="ts">
  import Book from './book/Book.svelte'
  import AchievementsModal from './modals/AchievementsModal.svelte'
  import TermModal from './modals/TermModal.svelte'
  import TradeModal from './modals/TradeModal.svelte'

  // 盖在正文上的各层，顺序与原 index.html 一致
</script>

<TermModal />
<AchievementsModal />
<TradeModal />
<Book />
