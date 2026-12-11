import React from 'react';
import { ArrowRight } from 'lucide-react';
import { DIMENSIONS } from '../data/dimensions';

export const MethodologyView: React.FC<{ onStartQuiz: () => void }> = ({ onStartQuiz }) => (
  <div className="method-page">
    <p className="section-label">测试说明</p>
    <h1>这份结果是怎么来的？</h1>
    <p className="method-intro">
      我们把你的日常选择整理成六种倾向，再与 120
      位历史人物的设定进行比较。结果是一种阅读和自我观察的方式。
    </p>
    <section>
      <h2>先选择适合自己的版本</h2>
      <p>
        快速版有 12 题（每维 2 题），适合先体验；完整版有 18
        题（每维 3 题），会从更多场景了解你的选择。两种版本的题量不同，匹配结果可能不同。按平时的自己作答，不必寻找“更好”的答案。
      </p>
    </section>
    <section>
      <h2>比较哪些方面</h2>
      <div className="method-dimensions">
        {DIMENSIONS.map((dimension) => (
          <div key={dimension.key}>
            <h3>{dimension.label}</h3>
            <p>
              {dimension.lowLabel}
              <span>—</span>
              {dimension.highLabel}
            </p>
            <small>{dimension.description}</small>
          </div>
        ))}
      </div>
    </section>
    <section>
      <h2>怎样理解相似度</h2>
      <p>
        相似度来自六维分数的距离与整体倾向比较。它表示两组设定的接近程度，不是“有多大概率就是这种人”，也不是科学准确率。人物的六维数值是编辑设定，不能当作对历史人物做过的心理测量。
      </p>
      <p>
        目前有些人物比另一些人物更容易匹配到，尤其是完整版中的极端倾向人物。我们保留了这些限制，也持续检查分布。可以把结果当作认识人物的起点，而不是给自己的标签。
      </p>
    </section>
    <section>
      <h2>记录保存在哪里</h2>
      <p>
        答题、计分和匹配在浏览器中完成，不需要注册。测试记录保存在当前浏览器；换设备、换浏览器或清除站点数据后，不会自动同步。联网完成缓存后，已加载的页面与人物资料可以离线查看。
      </p>
    </section>
    <button type="button" className="ui-button ui-button-primary" onClick={onStartQuiz}>
      开始测试
      <ArrowRight size={17} aria-hidden="true" />
    </button>
  </div>
);
