import React, { useState, useEffect } from 'react';
import ReactSlider from 'react-slider';
import { 
  MdHealthAndSafety, 
  MdFamilyRestroom, 
  MdWork, 
  MdCelebration, 
  MdHome, 
  MdVolunteerActivism, 
  MdCheckCircle,
  MdAttachMoney,
  MdSchool
} from 'react-icons/md';
import '../styles/Page3.css';
import '../styles/buttons.css';
import { areasWith } from '../lifeAreas';
import { scrollLatestCard } from '../scrollCard';

function scoresFromBase(baseScores) {
  return LIFE_AREAS.map((_, i) => (typeof baseScores[i] === 'number' ? baseScores[i] : 5));
}

function previousThumb(props, state) {
  return (
    <div {...props} tabIndex={-1} aria-hidden="true" className="page2-slider-thumb page3-prev-thumb">
      <span className="page2-slider-value-inside page3-prev-value">{state.valueNow}</span>
    </div>
  );
}

const LIFE_AREAS = areasWith({
  health: {
    prompt: 'Better nutrition, gym/therapy, medical checks, or more harmful activities?',
    icon: MdHealthAndSafety
  },
  family: {
    prompt: 'Fun visits, shared trips, thoughtful gifts or higher expectations?',
    icon: MdFamilyRestroom
  },
  career: {
    prompt: 'More likely to move towards the right career for you?',
    icon: MdWork
  },
  lifestyle: {
    prompt: 'Budget for meaningful hobbies & travel, or just more spending?',
    icon: MdCelebration
  },
  housing: {
    prompt: 'Ability to build emergency fund, clear debt, improve home safety?',
    icon: MdHome
  },
  giving: {
    prompt: 'Would your giving increase either in money, time or impact?',
    icon: MdVolunteerActivism
  },
  growth: {
    prompt: 'Coaching, retreats, further study, purpose projects or less motivation?',
    icon: MdSchool
  }
});

const Page3 = ({ baseScores = [], onSubmit, onStepChange }) => {
  const [tutorialStep, setTutorialStep] = useState(0);
  const [newScores, setNewScores] = useState(() => scoresFromBase(baseScores));
  const [revealed, setRevealed] = useState(1);
  useEffect(() => {
    if (onStepChange && tutorialStep > 0) onStepChange(revealed);
  }, [revealed, onStepChange, tutorialStep]);

  useEffect(() => {
    if (tutorialStep === 0) return;
    scrollLatestCard('.page2-card');
  }, [revealed, tutorialStep]);

  const handleSliderChange = (idx, value) => {
    const updated = [...newScores];
    updated[idx] = value;
    setNewScores(updated);
  };

  const revealNext = (idx) => {
    if (idx === revealed - 1 && revealed < LIFE_AREAS.length) {
      setRevealed(revealed + 1);
    }
  };

  const handleSliderRelease = (idx) => {
    revealNext(idx);
  };

  // Only show the tutorial slide if tutorialStep === 0
  if (tutorialStep === 0) {
    return (
      <div className="page2-form">
        <h2 className="page2-title" style={{marginBottom: '2.5rem'}}>
          <span style={{color: '#97A1FF'}}>Now imagine a</span> full year's salary lands in your<br/>bank account <span style={{color: '#97A1FF'}}>tomorrow.</span>
        </h2>
        <div className="tutorial-visual" style={{
          background: 'linear-gradient(135deg, rgba(183, 155, 255, 0.1), rgba(97, 161, 255, 0.1))',
          border: '1px solid rgba(183, 155, 255, 0.3)',
          borderRadius: '20px',
          padding: '2rem',
          margin: '2rem auto',
          maxWidth: '500px',
          textAlign: 'center',
          backdropFilter: 'blur(10px)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Animated background elements */}
          <div style={{
            position: 'absolute',
            top: '-50%',
            left: '-50%',
            width: '200%',
            height: '200%',
            background: 'radial-gradient(circle, rgba(183, 155, 255, 0.1) 0%, transparent 70%)',
            animation: 'pulse 3s ease-in-out infinite',
            pointerEvents: 'none'
          }}></div>
          
          <div style={{
            fontSize: '4rem',
            marginBottom: '1rem',
            animation: 'bounce 2s ease-in-out infinite'
          }}>
            <MdAttachMoney style={{ fontSize: '4rem', color: '#FFD700' }} />
          </div>
          
          <h3 style={{
            color: '#B79BFF',
            fontSize: '1.5rem',
            marginBottom: '1rem',
            fontWeight: '600'
          }}>What would change?</h3>
          
          <p style={{
            color: '#E0E0E0',
            fontSize: '1.1rem',
            lineHeight: '1.6',
            marginBottom: '0'
          }}>
            Think about how this windfall could transform<br/>
            different areas of your life...
          </p>
        </div>
        <button type="button" className="btn btn-primary-active" onClick={() => setTutorialStep(1)}>
          Got it
        </button>
      </div>
    );
  }

  return (
    <div className="page2-form">
        <h2 className="page2-title">If you put extra money into each area, what score could you reach?</h2>
      <p className="page2-desc">
        Slide from <b style={{fontWeight: 700}}>0 (needs work)</b> to <b style={{fontWeight: 700}}>10 (thriving)</b>. The top slider is the score you just gave. Move the one labeled with extra money.
      </p>
      <div className="page2-cards-wrapper" style={{position: 'relative'}}>
        {LIFE_AREAS.slice(0, revealed).map((area, idx) => {
          const colorClass = idx % 3 === 0 ? 'card-dark' : idx % 3 === 1 ? 'card-green' : 'card-pink';
          const IconComponent = area.icon;
          return (
            <div key={area.id} className={`page2-card ${colorClass}`} style={{
              opacity: 1,
              transform: 'translateY(0)',
              transition: 'all 0.4s ease'
            }}>
              <div className="page2-card-label">
                <IconComponent style={{ marginRight: '10px', verticalAlign: 'middle' }} />
                {area.label}
              </div>
              <div className="page2-card-prompt">{area.prompt}</div>
              <div className="page3-prev-label">Previous selection</div>
              <div className="page2-slider-row">
                <div style={{position: 'relative', width: '100%', height: '44px'}}>
                  <ReactSlider
                    min={0}
                    max={10}
                    value={typeof baseScores[idx] === 'number' ? baseScores[idx] : 0}
                    disabled
                    className="page2-slider page3-prev-slider"
                    thumbClassName="page2-slider-thumb page3-prev-thumb"
                    trackClassName="page2-slider-track"
                    renderThumb={previousThumb}
                    renderTrack={(props, state) => (
                      <div {...props} className={`page2-slider-track ${state.index === 0 ? 'filled' : 'unfilled'} page3-prev-track`}></div>
                    )}
                  />
                </div>
                <div className="page2-slider-labels">
                  <span className="page2-slider-label">Needs work (0)</span>
                  <span className="page2-slider-label">Thriving (10)</span>
                </div>
              </div>
              <div className="page3-prev-label">With extra money</div>
              <div className="page2-slider-row">
                <div style={{position: 'relative', width: '100%', height: '44px'}}>
                  <ReactSlider
                    min={0}
                    max={10}
                    value={newScores[idx]}
                    ariaLabel={`${area.label}, with extra money`}
                    onChange={(value) => handleSliderChange(idx, value)}
                    onAfterChange={() => handleSliderRelease(idx)}
                    className="page2-slider"
                    thumbClassName="page2-slider-thumb"
                    trackClassName="page2-slider-track"
                    renderThumb={(props, state) => (
                      <div {...props} className="page2-slider-thumb">
                        <span className="page2-slider-value-inside">{state.valueNow}</span>
                      </div>
                    )}
                    renderTrack={(props, state) => (
                      <div {...props} className={`page2-slider-track ${state.index === 0 ? 'filled' : 'unfilled'}`}></div>
                    )}
                  />
                </div>
                <div className="page2-slider-labels">
                  <span className="page2-slider-label">Needs work (0)</span>
                  <span className="page2-slider-label">Thriving (10)</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <button
        type="button"
        className="btn btn-primary-active page2-complete-btn"
        onClick={() => {
          if (revealed < LIFE_AREAS.length) {
            revealNext(revealed - 1);
          } else if (onSubmit) {
            onSubmit(newScores);
          }
        }}
      >
        <MdCheckCircle style={{ marginRight: '8px', verticalAlign: 'middle' }} />
        {revealed < LIFE_AREAS.length ? 'Next area' : 'Next'}
      </button>
    </div>
  );
};

export default Page3; 