import React, { useState } from 'react';
import ReactSlider from 'react-slider';
import { 
  MdHealthAndSafety, 
  MdFamilyRestroom, 
  MdWork, 
  MdCelebration, 
  MdHome, 
  MdVolunteerActivism, 
  MdSchool,
  MdCheckCircle,
  MdStar
} from 'react-icons/md';
import '../styles/Page2.css';
import '../styles/buttons.css';
import { areasWith } from '../lifeAreas';
import { scrollLatestCard } from '../scrollCard';

const LIFE_AREAS = areasWith({
  health: {
    prompt: 'How am I doing mentally and physically?',
    icon: MdHealthAndSafety
  },
  family: {
    prompt: 'Do I have people I rely on and who rely on me?',
    icon: MdFamilyRestroom
  },
  career: {
    prompt: 'Do I earn enough for the life I want, in a career that feels right?',
    icon: MdWork
  },
  lifestyle: {
    prompt: 'Do I spend intentionally on joy, or just impulse?',
    icon: MdCelebration
  },
  housing: {
    prompt: 'Does my living situation support or stress me?',
    icon: MdHome
  },
  giving: {
    prompt: 'Do I give time or money to causes I care about?',
    icon: MdVolunteerActivism
  },
  growth: {
    prompt: 'Am I learning and moving toward my purpose?',
    icon: MdSchool
  }
});

const Page2 = ({ onSubmit, onStepChange }) => {
  const [scores, setScores] = useState(Array(LIFE_AREAS.length).fill(5));
  const [revealed, setRevealed] = useState(1);
  const [newlyRevealedCard, setNewlyRevealedCard] = useState(null);
  React.useEffect(() => {
    if (onStepChange) onStepChange(revealed);
  }, [revealed, onStepChange]);

  React.useEffect(() => {
    scrollLatestCard('.page2-card');
  }, [revealed]);

  // Clear the newly revealed card after animation completes
  React.useEffect(() => {
    if (newlyRevealedCard !== null) {
      const timer = setTimeout(() => {
        setNewlyRevealedCard(null);
      }, 800); // Match the animation duration (0.8s)
      return () => clearTimeout(timer);
    }
  }, [newlyRevealedCard]);

  const handleSliderChange = (idx, value) => {
    const newScores = [...scores];
    newScores[idx] = value;
    setScores(newScores);
  };

  const revealNext = (idx) => {
    if (idx === revealed - 1 && revealed < LIFE_AREAS.length) {
      setRevealed(revealed + 1);
      setNewlyRevealedCard(revealed);
    }
  };

  const handleSliderRelease = (idx) => {
    revealNext(idx);
  };

  return (
    <div className="page2-form">
      <h2 className="page2-title">How are you really doing right now?</h2>
      <p className="page2-desc">
        Slide to rate each part of your life from{' '}
        <span className="page2-desc-em">0 (needs work)</span> to{' '}
        <span className="page2-desc-em">10 (thriving)</span>.
      </p>
      <div className="page2-cards-wrapper" style={{position: 'relative'}}>
        {LIFE_AREAS.slice(0, revealed).map((area, idx) => {
          const colorClass = idx % 3 === 0 ? 'card-dark' : idx % 3 === 1 ? 'card-green' : 'card-pink';
          const isNewlyRevealed = idx === newlyRevealedCard; // Use the tracked newly revealed card
          const IconComponent = area.icon;
          return (
            <div 
              key={area.id} 
              className={`page2-card ${colorClass} ${isNewlyRevealed ? 'newly-revealed' : ''}`}
            >
              <div className="page2-card-label">
                <IconComponent style={{ marginRight: '10px', verticalAlign: 'middle' }} />
                {area.label}
              </div>
              <div className="page2-card-prompt">{area.prompt}</div>
              <div className="page2-slider-row">
                <div style={{position: 'relative', width: '100%', height: '44px'}}>
                  <ReactSlider
                    min={0}
                    max={10}
                    value={scores[idx]}
                    ariaLabel={`${area.label}, from 0 needs work to 10 thriving`}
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
      {revealed === 1 && (
        <div className="page2-remember">
          <MdStar style={{ marginRight: '8px', verticalAlign: 'middle', color: '#B79BFF' }} />
          <b>Remember</b><br/>
          Let the question under each heading guide your reflection<br/>
          <span className="page2-desc-em">There are no right answers here.</span>
        </div>
      )}
      <button
        type="button"
        className="btn btn-primary-active page2-complete-btn"
        onClick={() => {
          if (revealed < LIFE_AREAS.length) {
            revealNext(revealed - 1);
          } else if (onSubmit) {
            onSubmit(scores);
          }
        }}
      >
        <MdCheckCircle style={{ marginRight: '8px', verticalAlign: 'middle' }} />
        {revealed < LIFE_AREAS.length ? 'Next area' : 'Next'}
      </button>
    </div>
  );
};

export default Page2; 