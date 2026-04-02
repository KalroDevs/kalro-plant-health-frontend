import React from 'react';
import { useToast } from '../../hooks/useToast';

const ToolsSection = ({ openModal }) => {
  const { showToast } = useToast();

  const tools = [
    { id: 'riskmap', icon: 'fa-map-marked-alt', title: 'Pest Risk Map', description: 'Predictive risk zones' },
    { id: 'aiDiagnostic', icon: 'fa-brain', title: 'AI Diagnostic', description: 'Image recognition' },
    { id: 'ipm', icon: 'fa-chart-line', title: 'IPM Guides', description: 'Step-by-step IPM' },
    { id: 'earlyWarning', icon: 'fa-bell', title: 'Early Warning', description: 'Outbreak alerts' },
    { id: 'surveillance', icon: 'fa-clipboard-list', title: 'Submit Surveillance', description: 'Report records' },
    { id: 'scouting', icon: 'fa-mobile-alt', title: 'Mobile Scouting App', description: 'Offline data collection' }
  ];

  const getToolContent = (toolId) => {
    const contentMap = {
      riskmap: `<div class="text-center py-2"><i class="fas fa-map fa-3x text-success mb-3"></i><p>Tool preview: Pest Risk Map — full version coming soon.</p><button class="btn btn-success" onclick="window.demoFeature()">Launch Demo</button></div>`,
      aiDiagnostic: `<div><i class="fas fa-camera fa-2x mb-3"></i><p>Upload a clear photo of damaged leaf or pest</p><input type="file" class="form-control mb-3"><button class="btn btn-success" onclick="window.demoFeature()">Analyze Image</button></div>`,
      ipm: `<h6 class="fw-bold">🌿 Integrated Pest Management Principles</h6><ul><li>Cultural: Crop rotation, resistant varieties</li><li>Biological: Trichogramma, neem, Beauveria</li><li>Chemical: Threshold-based, selective pesticides</li></ul><button class="btn btn-outline-success mt-2" onclick="window.demoFeature()">Download Guide</button>`,
      earlyWarning: `<div class="text-center py-2"><i class="fas fa-bell fa-3x text-success mb-3"></i><p>Early warning system for pest outbreaks</p><button class="btn btn-success" onclick="window.demoFeature()">Subscribe to Alerts</button></div>`,
      surveillance: `<form id="survForm"><input class="form-control mb-2" placeholder="Crop affected"><input class="form-control mb-2" placeholder="Pest/Disease name"><input class="form-control mb-2" placeholder="Location (County)"><textarea class="form-control mb-2" placeholder="Severity description"></textarea><button type="submit" class="btn btn-success w-100">Submit Record</button></form>`,
      scouting: `<div class="text-center py-2"><i class="fas fa-mobile-alt fa-3x text-success mb-3"></i><p>Mobile scouting app for offline data collection</p><button class="btn btn-success" onclick="window.demoFeature()">Download App</button></div>`
    };
    return contentMap[toolId] || '<p>Tool coming soon</p>';
  };

  const titles = {
    riskmap: "Pest Risk Map",
    aiDiagnostic: "AI Diagnostic",
    ipm: "IPM Guides",
    earlyWarning: "Early Warning System",
    surveillance: "Submit Surveillance Record",
    scouting: "Mobile Scouting App"
  };

  const handleToolClick = (toolId) => {
    const title = titles[toolId];
    const content = getToolContent(toolId);
    openModal(title, content);
    
    window.demoFeature = () => {
      showToast('Feature activated after login', 'success');
    };
  };

  return (
    <section className="tools-section">
      <div className="container">
        <div className="section-title">
          <i className="fas fa-toolbox text-success me-2"></i>Essential Plant Health Tools
        </div>
        <div className="row g-4">
          {tools.map(tool => (
            <div key={tool.id} className="col-md-4 col-lg-2">
              <div className="tool-card" onClick={() => handleToolClick(tool.id)}>
                <div className="tool-icon">
                  <i className={`fas ${tool.icon}`}></i>
                </div>
                <h5>{tool.title}</h5>
                <p className="small">{tool.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ToolsSection;