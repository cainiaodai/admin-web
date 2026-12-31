<template>
  <div class="organization-setting">
    <!-- 横向导航 -->
    <LayoutHeader></LayoutHeader>

    <!-- 主体区域 -->
    <div class="main-layout">
      <div class="main-container">
        <!-- 左侧子导航 -->
        <LayoutSubnav></LayoutSubnav>
        <!-- 右侧内容 -->
        <router-view></router-view>
      </div>
      <LayoutFooter></LayoutFooter>
    </div>
  </div>
</template>

<script setup>
import LayoutHeader from '@/components/LayoutHeader.vue';
import LayoutSubnav from '@/components/LayoutSubnav.vue';
import LayoutFooter from '@/components/LayoutFooter.vue';
</script>

<style scoped>
.organization-setting {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  box-sizing: border-box;
}

.main-layout {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background-color: var(--el-bg-color-page);
  overflow: hidden;
}

.main-container {
  flex: 1;
  display: flex;
  overflow: hidden;
}
</style>