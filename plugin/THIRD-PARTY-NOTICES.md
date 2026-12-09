# Third-Party Notices

本插件包含从下列开源项目**移植**（Go → Rust）的分支模型逻辑。移植件保留原版权与许可，并在此声明来源、用途与改动。本文件随插件包一起分发。

移植原则（与仓库 `docs/port/PROVENANCE.md` 一致）：
- 仅移植「分支模型命令语义与配置」所需模块；不做整包直接包含，不引入与本插件用途无关的代码。
- 移植为功能等价翻译（Go → Rust），非逐字节复刻；每个移植源文件头部标注上游文件、commit、SPDX 与用途。
- 上游原始 Go 源码仅在开发时临时拉取到 `.scratch/vendor-src/`，移植完成后删除，不随插件分发。

---

## 1. git-flow-next

- 项目：git-flow-next
- 仓库：https://github.com/gittower/git-flow-next
- 版本：v2.1.0（commit `c84f076ac284be94a37504fd0c706d46b6f17e5f`）
- 许可：BSD 2-Clause
- 用途：在本插件中提供 git-flow 分支模型（feature/release/hotfix/support、init/config 等）的移植实现。

### License (BSD 2-Clause)

```
BSD 2-Clause License

Copyright (c) 2024, git-flow-next contributors
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

### Upstream attribution retained by git-flow-next (also BSD 2-Clause)

```
This software is based on:

git-flow (AVH Edition)
Copyright (c) 2010-2017 Vincent Driessen, Peter van der Does
https://github.com/petervanderdoes/gitflow-avh

git-flow
Copyright (c) 2010-2012 Vincent Driessen
https://github.com/nvie/gitflow
```

---

## 2. Git Town

- 项目：Git Town
- 仓库：https://github.com/git-town/git-town
- 版本：v24.2.0（commit `dfc1fb6b8583cc4d0df7e1ef785ac1bc9540bd70`）
- 许可：MIT
- 用途：在本插件中提供 GitHub Flow / GitLab Flow / trunk-based 及栈式分支（hack/append/prepend/set-parent/sync/ship/kill/prune 等）的移植实现。

### License (MIT)

```
The MIT License (MIT)

Copyright (c) 2014-2024 the Git Town creators

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

---

## 3. 我们自己的许可

本插件自身代码（非移植部分）采用 MIT 许可。移植件的许可仍归各自上游，见上。
