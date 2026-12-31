import { createApp } from 'vue'
import App from './App.vue'             //引入vue根组件
import ElementPlus from 'element-plus'  //导入 ElementPlus 组件库的所有模块和功能 
import 'element-plus/dist/index.css'    //导入 ElementPlus 组件库所需的全局 CSS 样式
import 'element-plus/theme-chalk/dark/css-vars.css'  //导入 黑色主题样式
import { createPinia } from 'pinia';    //导入 Pinia
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'//导入 piniaPluginPersistedstate
import router from './router'           // 引入vue-router路由配置
import 'element-plus/theme-chalk/dark/css-vars.css' 
//import '@/mock/response'                    // 引入axios-mock组件，模拟用户登录数据 注意:只能引入一个axios-mock组件


const app = createApp(App)


app.use(ElementPlus);      //注册Element Plus
//创建Pinia存储
const piniaStore = createPinia();
//将插件添加到 pinia 实例上
piniaStore.use(piniaPluginPersistedstate);
//注册 Pinia 存储
app.use(piniaStore);
//注册 vue router 路由
app.use(router)

app.mount('#app');