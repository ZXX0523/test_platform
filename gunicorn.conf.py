workers = 5    # 定义同时开启的处理请求的进程数量，根据网站流量适当调整
worker_class = "gevent"   # 采用gevent库，支持异步处理请求，提高吞吐量
bind = "0.0.0.0:8003"

# 日志配置
accesslog = "-"  # 访问日志输出到标准输出（Docker会捕获）
errorlog = "-"   # 错误日志输出到标准错误（Docker会捕获）
loglevel = "info"  # 日志级别：debug, info, warning, error, critical
capture_output = True  # 捕获应用中的print输出
access_log_format = '%(h)s %(l)s %(u)s %(t)s "%(r)s" %(s)s %(b)s "%(f)s" "%(a)s"'