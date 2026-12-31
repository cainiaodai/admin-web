import { logSwitch } from "@/control/logSwitch";

/**
 * 输出日志信息到浏览器的控制台
 * @param {操作位置} place 
 * @param {日志信息} message 
 */
export const outputLogs = (place="null", message="null")=>{
    if ( logSwitch.value ){
        const now = new Date();
        console.log("[ "+now.toLocaleString("zh-CN") + "] [ "+place+" ] : "+ message);
    }
}