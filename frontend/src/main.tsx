import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ConfigProvider, App as AntdApp } from 'antd'
import zhCN from 'antd/es/locale/zh_CN'
import { BrowserRouter } from 'react-router-dom' 

createRoot(document.getElementById('root')!).render(
  <ConfigProvider
  locale={zhCN} 
  theme={{token:{colorPrimary:'#1677ff',borderRadius:6}}}>
    <AntdApp>
      <BrowserRouter>
        <App/>
      </BrowserRouter>
    </AntdApp>
  </ConfigProvider>


)
