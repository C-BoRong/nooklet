<template>
  <div class="notfound container container--narrow">
    <p class="notfound__code"><span class="prompt-sign" aria-hidden="true">$</span> cd /{{ $route.path.replace(/^\/+/, '') || 'unknown' }}</p>
    <pre class="ascii-art" aria-hidden="true">+--------------------------------------+
|  ERROR 404: page not found           |
|  > try: cd ~  (go back home)         |
+--------------------------------------+</pre>
    <h1 class="notfound__title">这个页面不在窝里</h1>
    <p class="notfound__text">
      你访问的地址不存在，可能是链接写错了或者页面被移走了。回到主页看看本周推荐，或者去全部游戏页逛逛。
    </p>
    <div class="not-found-actions">
      <RouterLink to="/" class="btn btn-primary">&gt; 回到主页 →</RouterLink>
      <RouterLink to="/games" class="btn btn-secondary">浏览全部游戏</RouterLink>
    </div>
  </div>
</template>
