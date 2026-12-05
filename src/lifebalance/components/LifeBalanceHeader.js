import React from 'react';
import { MdAssessment } from 'react-icons/md';
import '../styles/LifeBalanceHeader.css';
import { APP_VERSION_LABEL, APP_VERSION_TITLE } from '../../app-version';

const LifeBalanceHeader = ({ stageLabel, currentStep, totalSteps }) => {
  return (
    <div className={`life-balance-header${stageLabel ? '' : ' life-balance-header-solo'}`}>
      <div className="life-balance-header-inner">
        <div className="logo-container">
          <img src="/WhiteLogo.png" alt="LifeSmart" className="logo-icon" />
          <span className="app-version" title={APP_VERSION_TITLE}>{APP_VERSION_LABEL}</span>
        </div>
        {stageLabel && (
          <div
            className="question-progress"
            aria-label={`${stageLabel}, area ${currentStep} of ${totalSteps}`}
          >
            <MdAssessment style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            {stageLabel} {currentStep}/{totalSteps}
          </div>
        )}
      </div>
    </div>
  );
};

export default LifeBalanceHeader; 