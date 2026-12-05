import React, { useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { 
  MdDownload, 
  MdPictureAsPdf, 
  MdAssessment,
  MdTrendingUp,
  MdAccessTime,
  MdAttachMoney,
  MdLightbulb,
  MdSave
} from 'react-icons/md';
import '../styles/Page5.css';
import { track } from '../../lib/lifesmart-analytics';
import { getMoneyAction, getTimeAction } from '../advice';

function jumpHeading(value) {
  if (value > 0) return 'Biggest jump with';
  if (value < 0) return 'Smallest drop with';
  return 'No lift from';
}

function jumpPoints(value) {
  if (!Number.isFinite(value)) return '';
  if (value > 0) return `+${value} points`;
  if (value < 0) return `${value} points`;
  return '0 points';
}

const Page5 = ({
  averages = { now: 6.1, money: 7.8, time: 7.3 },
  biggestMoney = { id: 'health', area: 'Health & Well-being', value: 3.0 },
  biggestTime = { id: 'health', area: 'Health & Well-being', value: 2.5 },
  onRestart,
}) => {
  const pageRef = useRef(null);

  // Advice is looked up by the shared area id, not the display label.
  const moneyAction = getMoneyAction(biggestMoney, averages);
  const timeAction = getTimeAction(biggestTime, averages);

  const downloadAsImage = async () => {
    if (!pageRef.current) return;
    
    try {
      // Force a re-render to ensure all data is visible
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Temporarily add export attribute for better styling
      pageRef.current.setAttribute('data-exporting', 'true');
      
      // Force all content to be visible and rendered
      const allElements = pageRef.current.querySelectorAll('*');
      allElements.forEach(el => {
        if (el.style.display === 'none') el.style.display = 'block';
        if (el.style.visibility === 'hidden') el.style.visibility = 'visible';
        if (el.style.opacity === '0') el.style.opacity = '1';
      });
      
      const canvas = await html2canvas(pageRef.current, {
        backgroundColor: '#0D0C20',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        width: undefined,
        height: undefined,
        scrollX: 0,
        scrollY: 0,
        windowWidth: undefined,
        windowHeight: undefined,
        foreignObjectRendering: false,
        removeContainer: false,
        ignoreElements: (element) => {
          // Don't ignore any elements - capture everything
          return false;
        },
        onclone: (clonedDoc) => {
          // Ensure the cloned element maintains proper styling
          const clonedElement = clonedDoc.querySelector('.page5-container');
          if (clonedElement) {
            clonedElement.style.width = '100%';
            clonedElement.style.height = 'auto';
            clonedElement.style.position = 'relative';
            clonedElement.style.overflow = 'visible';
            clonedElement.style.display = 'flex';
            clonedElement.style.flexDirection = 'column';
            clonedElement.style.alignItems = 'center';
          }
          
          // Ensure all text content is visible
          const allTextElements = clonedDoc.querySelectorAll('*');
          allTextElements.forEach(el => {
            if (el.style.display === 'none') el.style.display = 'block';
            if (el.style.visibility === 'hidden') el.style.visibility = 'visible';
            if (el.style.opacity === '0') el.style.opacity = '1';
          });
        }
      });
      
      // Remove export attribute
      pageRef.current.removeAttribute('data-exporting');
      
      const link = document.createElement('a');
      link.download = `life-balance-snapshot-${new Date().toISOString().split('T')[0]}.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
      track('result_exported', { tool: 'life-balance', format: 'image' });
    } catch (error) {
      console.error('Error generating image:', error);
      // Ensure export attribute is removed even on error
      if (pageRef.current) {
        pageRef.current.removeAttribute('data-exporting');
      }
      track('tool_error', { tool: 'life-balance', code: 'export-image-failed' });
      alert('Failed to generate image. Please try again.');
    }
  };

  const downloadAsPDF = async () => {
    if (!pageRef.current) return;
    
    try {
      // Force a re-render to ensure all data is visible
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Temporarily add export attribute for better styling
      pageRef.current.setAttribute('data-exporting', 'true');
      
      // Force all content to be visible and rendered
      const allElements = pageRef.current.querySelectorAll('*');
      allElements.forEach(el => {
        if (el.style.display === 'none') el.style.display = 'block';
        if (el.style.visibility === 'hidden') el.style.visibility = 'visible';
        if (el.style.opacity === '0') el.style.opacity = '1';
      });
      
      const canvas = await html2canvas(pageRef.current, {
        backgroundColor: '#0D0C20',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        width: undefined,
        height: undefined,
        scrollX: 0,
        scrollY: 0,
        windowWidth: undefined,
        windowHeight: undefined,
        foreignObjectRendering: false,
        removeContainer: false,
        ignoreElements: (element) => {
          // Don't ignore any elements - capture everything
          return false;
        },
        onclone: (clonedDoc) => {
          // Ensure the cloned element maintains proper styling
          const clonedElement = clonedDoc.querySelector('.page5-container');
          if (clonedElement) {
            clonedElement.style.width = '100%';
            clonedElement.style.height = 'auto';
            clonedElement.style.position = 'relative';
            clonedElement.style.overflow = 'visible';
            clonedElement.style.display = 'flex';
            clonedElement.style.flexDirection = 'column';
            clonedElement.style.alignItems = 'center';
          }
          
          // Ensure all text content is visible
          const allTextElements = clonedDoc.querySelectorAll('*');
          allTextElements.forEach(el => {
            if (el.style.display === 'none') el.style.display = 'block';
            if (el.style.visibility === 'hidden') el.style.visibility = 'visible';
            if (el.style.opacity === '0') el.style.opacity = '1';
          });
        }
      });
      
      // Remove export attribute
      pageRef.current.removeAttribute('data-exporting');
      
      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 295; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`life-balance-snapshot-${new Date().toISOString().split('T')[0]}.pdf`);
      track('result_exported', { tool: 'life-balance', format: 'pdf' });
    } catch (error) {
      console.error('Error generating PDF:', error);
      // Ensure export attribute is removed even on error
      if (pageRef.current) {
        pageRef.current.removeAttribute('data-exporting');
      }
      track('tool_error', { tool: 'life-balance', code: 'export-pdf-failed' });
      alert('Failed to generate PDF. Please try again.');
    }
  };

  return (
    <>
    <div className="page5-container custom-layout" ref={pageRef}>
      <h2 className="page5-title snapshot-title">
        Here's your <span className="snapshot-accent">Personal Snapshot</span>
      </h2>
      <p className="page5-desc snapshot-subtitle">
        On average, here's how you rate your life
      </p>

      {/* Three-column average score box */}
      <div className="snapshot-averages-row">
        <div className="snapshot-average-col">
          <div className="snapshot-average-label">
            <MdAssessment style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Now
          </div>
          <div className="snapshot-average-value">{averages.now}/10</div>
        </div>
        <div className="snapshot-average-col">
          <div className="snapshot-average-label">
            <MdAttachMoney style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            With money
          </div>
          <div className="snapshot-average-value">{averages.money}/10</div>
        </div>
        <div className="snapshot-average-col">
          <div className="snapshot-average-label">
            <MdAccessTime style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            With time
          </div>
          <div className="snapshot-average-value">{averages.time}/10</div>
        </div>
      </div>

      {/* Two horizontally aligned jump boxes */}
      <div className="snapshot-jumps-row">
        <div className="snapshot-jump-box">
          <div className="snapshot-jump-label">
            <MdTrendingUp style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            {jumpHeading(biggestMoney.value)} <span className="money-accent">money</span>
          </div>
          <div className="snapshot-jump-area">{biggestMoney.value > 0 || biggestMoney.value < 0 ? biggestMoney.area : 'Every area stays where it is'}</div>
          <div className="snapshot-jump-value">{jumpPoints(biggestMoney.value)}</div>
        </div>
        <div className="snapshot-jump-box">
          <div className="snapshot-jump-label">
            <MdTrendingUp style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            {jumpHeading(biggestTime.value)} <span className="time-accent">time</span>
          </div>
          <div className="snapshot-jump-area">{biggestTime.value > 0 || biggestTime.value < 0 ? biggestTime.area : 'Every area stays where it is'}</div>
          <div className="snapshot-jump-value">{jumpPoints(biggestTime.value)}</div>
        </div>
      </div>

      {/* What can you do now? section */}
      <div className="snapshot-section-divider">
        <span className="snapshot-section-title">
          <MdLightbulb style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          What can you do now?
        </span>
      </div>
      <div className="snapshot-actions-row">
        <div className="snapshot-action-card">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <MdAttachMoney style={{ marginRight: '8px', color: '#64FFD0' }} />
            <strong>Money Action:</strong>
          </div>
          {moneyAction}
        </div>
        <div className="snapshot-action-card">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <MdAccessTime style={{ marginRight: '8px', color: '#FF9264' }} />
            <strong>Time Action:</strong>
          </div>
          {timeAction}
        </div>
      </div>

      {/* Key Takeaway section */}
      <div className="snapshot-section-divider">
        <span className="snapshot-section-title">
          <MdAssessment style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Key Takeaway
        </span>
      </div>
      <div className="snapshot-key-takeaway">
        Money is only a tool – its real power is the freedom and security it can buy. Yet time is a resource you can never earn back. This exercise shows where extra cash or extra hours would truly change your life, so you can aim for independence and contentment instead of simply chasing more money at the cost of other things.
      </div>

    </div>
    <div className="snapshot-actions-panel">
      <div className="snapshot-section-divider">
        <span className="snapshot-section-title">
          <MdSave style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Save your snapshot
        </span>
      </div>
      <div className="snapshot-download-row">
        <button
          type="button"
          className="snapshot-download-btn snapshot-download-image"
          onClick={downloadAsImage}
        >
          <MdDownload /> Download as Image
        </button>
        <button
          type="button"
          className="snapshot-download-btn snapshot-download-pdf"
          onClick={downloadAsPDF}
        >
          <MdPictureAsPdf /> Download as PDF
        </button>
        <button
          type="button"
          className="snapshot-download-btn snapshot-restart-btn"
          onClick={() => onRestart && onRestart()}
        >
          Start again
        </button>
      </div>
    </div>
    </>
  );
};

export default Page5; 