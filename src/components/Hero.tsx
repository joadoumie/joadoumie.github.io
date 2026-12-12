import { StreamingBio } from './StreamingBio';
import { AsciiCourt } from './AsciiCourt';
import { Icon } from './Icon';

export function Hero() {
  return (
    <section className="hero shell">
      <div className="hero-grid">
        <div className="intro">
          <div className="hero-eyebrow">
            <span>~/jordi</span> <b>$</b> <span className="command">whoami</span>
          </div>
          <h1 className="hero-name">
            <span>jordi</span>{' '}<span>adoumie<b>.</b></span>
          </h1>
          <p className="hero-role">product manager <span>@bloomberg</span> <i>/</i> bquant</p>
          <p className="hero-bio"><StreamingBio auto /></p>
          <div className="hero-links">
            <a href="https://github.com/joadoumie" target="_blank" rel="noreferrer"><Icon name="github"/>github</a>
            <a href="https://joadoumie.github.io/jordi-rants/" target="_blank" rel="noreferrer"><Icon name="book"/>jordi rants</a>
            <a href="#type"><Icon name="keyboard" size={20}/>type test</a>
          </div>
        </div>
        <AsciiCourt />
      </div>
      <a href="#about" className="scroll-hint"><Icon name="down" size={16}/> scroll <span>or press <kbd>j</kbd> <kbd>k</kbd></span></a>
    </section>
  );
}
