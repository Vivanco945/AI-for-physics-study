/* ------------------------------------------------------------------
   AI for physics study · 资源清单
   分类依据原始 Word 文档，并将“物理图谱”和“电子课本”合并为
   “电子书与图谱”，方便按学习路径浏览。
------------------------------------------------------------------ */

const SITE_DATA = {
  categories: [
    {
      id: "sim",
      index: "01",
      theme: "cyan",
      name: "物理仿真模拟",
      en: "INTERACTIVE SIMULATION",
      description: "拖动滑块、改变参数、观察反馈。先让现象发生，再让公式开口说话。",
      sites: [
        {
          number: "01",
          name: "PhET 互动仿真",
          desc: "物理 · 化学 · 生物 · 地学 · 数学",
          note: "免费的在线科学仿真程序",
          url: "https://phet.colorado.edu/zh_CN/",
          host: "phet.colorado.edu",
          icon: "assets/icons/phet.png",
          tags: ["仿真", "免费", "多学科"]
        },
        {
          number: "02",
          name: "Nusep 物理仿真",
          desc: "清华大学物理仿真平台",
          note: "在浏览器中观察物理过程",
          url: "https://nusep.phys.tsinghua.edu.cn/sim/1660564022577074178/page",
          host: "nusep.phys.tsinghua.edu.cn",
          icon: "assets/icons/nusep.png",
          tags: ["仿真", "清华", "物理模型"]
        },
        {
          number: "03",
          name: "Tensorphy 物理仿真",
          desc: "在线物理仿真与可视化",
          note: "把抽象模型变成可见的变化",
          url: "https://www.tensorphys.cn",
          host: "tensorphys.cn",
          icon: "assets/icons/tensorphy.png",
          tags: ["仿真", "可视化", "在线实验"]
        }
      ]
    },
    {
      id: "books",
      index: "02",
      theme: "gold",
      name: "电子书与图谱",
      en: "BOOKS & ATLAS",
      description: "从一页课本到一张知识地图。读得进去，也查得到来路。",
      sites: [
        {
          number: "04",
          name: "物理图谱 Atlas of Physics",
          desc: "把物理知识展开成一张可漫游的地图",
          note: "Atlas of Physics",
          url: "https://horaceleong.github.io/Atlas-of-Physics/",
          host: "horaceleong.github.io",
          icon: "assets/icons/atlas.png",
          tags: ["图谱", "电子书", "知识结构"]
        },
        {
          number: "07",
          name: "物理电子课本",
          desc: "人教版 · 初中 3 册 + 高中 6 册",
          note: "本地 PDF 书架，共 9 册",
          url: "textbooks.html",
          host: "本地电子书库",
          icon: "assets/icons/textbooks.png",
          tags: ["人教版", "电子课本", "9册"],
          local: true
        }
      ]
    },
    {
      id: "learn",
      index: "03",
      theme: "violet",
      name: "物理学习网站",
      en: "LEARNING LABS",
      description: "把课堂、目标与实验连接起来，按自己的节奏往前走。",
      sites: [
        {
          number: "05",
          name: "格物 · 高中物理实验室",
          desc: "在浏览器里做一场高中物理实验",
          note: "格物物理实验室",
          url: "https://miku109460091.github.io/gewu-physics-lab/",
          host: "miku109460091.github.io",
          icon: "assets/icons/gewu.png",
          tags: ["实验", "高中", "交互"]
        },
        {
          number: "06",
          name: "初高中物理知识目标链",
          desc: "沿着目标链，把初高中物理串起来",
          note: "物理知识目标链",
          url: "https://www.mubiaolian.com/mubiaolian-physics.html",
          host: "mubiaolian.com",
          icon: "assets/icons/mubiaolian.png",
          tags: ["目标链", "初高中", "知识网络"]
        }
      ]
    }
  ]
};
