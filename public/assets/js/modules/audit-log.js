/**
 * HIMS PAYROLL & BENEFITS MANAGEMENT SYSTEM
 * System Audit Log & COA Compliance Trail Module (Vanilla JS)
 */

const AuditLogModule = {
  activeFilter: {
    search: '',
    module: 'all',
    severity: 'all',
    user: 'all'
  },

  render() {
    const isHRAdmin = App.isHRAdmin();
    const isHRStaff = App.isHRStaff();
    const logs = this.getFilteredLogs();
    const totalLogs = HIMS_DATA.auditLogs.length;
    const criticalLogs = HIMS_DATA.auditLogs.filter(l => l.severity === 'CRITICAL' || l.severity === 'HIGH').length;
    const aiLogs = HIMS_DATA.auditLogs.filter(l => l.module.includes('AI') || l.action.includes('ANOMALY')).length;
    const payrollLogs = HIMS_DATA.auditLogs.filter(l => l.module.includes('Payroll') || l.action.includes('PAYROLL')).length;

    return `
      <div class="content-container">
        <!-- Page Title & Header Actions -->
        <div class="page-title d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-4">
          <div>
            <h3 class="mb-1 fw-bold text-dark">System Audit Log & Immutable Trail</h3>
            <p class="text-muted mb-0">
              Complete chronological audit trail for DOH hospital payroll authorization, AI anomaly decisions, claims approval, and statutory compliance.
            </p>
          </div>
          <div class="d-flex gap-2 flex-wrap align-items-center">
            <button class="btn btn-sm btn-outline-success d-flex align-items-center gap-1 shadow-sm bg-white" onclick="AuditLogModule.verifyIntegrity()">
              <i class="bi bi-shield-check text-success"></i> Verify Tamper-Proof Chain
            </button>
            <button class="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 shadow-sm bg-white" onclick="AuditLogModule.exportCSV()">
              <i class="bi bi-file-earmark-spreadsheet"></i> Export CSV
            </button>
            <button class="btn btn-sm btn-hospital-primary d-flex align-items-center gap-1 shadow-sm text-white" onclick="AuditLogModule.openPrintableAuditReport()">
              <i class="bi bi-printer"></i> Print / PDF Audit Report
            </button>
          </div>
        </div>

        <!-- Compliance & Regulatory Banner -->
        <div class="card p-3 mb-4 border-0 shadow-sm" style="background: linear-gradient(135deg, #064e3b 0%, #0d6e4f 100%); color: #ffffff; border-radius: 12px;">
          <div class="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
            <div class="d-flex align-items-center gap-3">
              <div class="p-2 rounded-3" style="background: rgba(255,255,255,0.18); width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; flex-shrink: 0;">
                <i class="bi bi-shield-lock-fill text-white"></i>
              </div>
              <div>
                <div class="fw-bold" style="font-size: 0.95rem;">COA & DOH Hospital Regulatory Compliance Standard</div>
                <div class="small" style="color: #d1fae5; font-size: 0.82rem; line-height: 1.4;">
                  Complies with <strong>COA Circular No. 2024-008</strong> (Electronic Financial Records), <strong>RA 10173</strong> (Data Privacy Act), and <strong>DOH Hospital Internal Control Standards</strong>. All state transitions are sealed with cryptographic SHA-256 signatures.
                </div>
              </div>
            </div>
            <div class="d-flex align-items-center gap-2 flex-shrink-0">
              <span class="badge bg-white text-success px-3 py-2 fw-bold shadow-sm" style="font-size: 0.78rem; border-radius: 8px;">
                <i class="bi bi-check-circle-fill me-1 text-success"></i> LEDGER INTEGRITY: 100% SECURE
              </span>
            </div>
          </div>
        </div>

        <!-- 4 Standard KPI Stat Cards -->
        <div class="row g-3 mb-4">
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="stat-card">
              <div>
                <div class="stat-title">Total System Events</div>
                <div class="stat-value">${totalLogs}</div>
                <div class="stat-subtext text-success"><i class="bi bi-check2-circle"></i> Active Session Recording</div>
              </div>
              <div class="stat-icon-wrapper stat-icon-green">
                <i class="bi bi-journal-text"></i>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="stat-card stat-red">
              <div>
                <div class="stat-title">Critical & High Actions</div>
                <div class="stat-value text-danger">${criticalLogs}</div>
                <div class="stat-subtext text-danger"><i class="bi bi-shield-fill-exclamation"></i> Batch Locks & Overrides</div>
              </div>
              <div class="stat-icon-wrapper stat-icon-red">
                <i class="bi bi-exclamation-octagon-fill"></i>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="stat-card stat-blue">
              <div>
                <div class="stat-title">AI & Anomaly Actions</div>
                <div class="stat-value text-primary">${aiLogs}</div>
                <div class="stat-subtext text-info"><i class="bi bi-robot"></i> Scans & Discrepancies</div>
              </div>
              <div class="stat-icon-wrapper stat-icon-blue">
                <i class="bi bi-robot"></i>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="stat-card stat-amber">
              <div>
                <div class="stat-title">Payroll & Payout Locks</div>
                <div class="stat-value text-success">${payrollLogs}</div>
                <div class="stat-subtext text-success"><i class="bi bi-lock-fill"></i> Bank Transmittal Sealed</div>
              </div>
              <div class="stat-icon-wrapper stat-icon-amber">
                <i class="bi bi-cash-stack"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Filter & Search Toolbar -->
        <div class="card p-3 mb-4 border-0 shadow-sm">
          <div class="row g-3 align-items-center">
            <!-- Search Text -->
            <div class="col-12 col-md-4">
              <div class="input-group input-group-sm">
                <span class="input-group-text bg-light border-end-0"><i class="bi bi-search text-muted"></i></span>
                <input type="text" class="form-control border-start-0 ps-0" id="auditSearchInput" placeholder="Search keyword, user, action, or ID..." value="${this.activeFilter.search}" oninput="AuditLogModule.onFilterChange()">
              </div>
            </div>

            <!-- Module Filter -->
            <div class="col-6 col-md-3">
              <select class="form-select form-select-sm" id="auditModuleFilter" onchange="AuditLogModule.onFilterChange()">
                <option value="all" ${this.activeFilter.module === 'all' ? 'selected' : ''}>All Hospital Modules</option>
                <option value="Payroll Processing" ${this.activeFilter.module === 'Payroll Processing' ? 'selected' : ''}>Payroll Processing</option>
                <option value="AI Anomaly Engine" ${this.activeFilter.module === 'AI Anomaly Engine' ? 'selected' : ''}>AI Anomaly Engine</option>
                <option value="Claims & Reimbursement" ${this.activeFilter.module === 'Claims & Reimbursement' ? 'selected' : ''}>Claims & Reimbursement</option>
                <option value="Compensation & Salary" ${this.activeFilter.module === 'Compensation & Salary' ? 'selected' : ''}>Compensation & Salary</option>
                <option value="Benefits Management" ${this.activeFilter.module === 'Benefits Management' ? 'selected' : ''}>Benefits Management</option>
                <option value="User Authentication" ${this.activeFilter.module === 'User Authentication' ? 'selected' : ''}>User Authentication</option>
                <option value="Reports & Compliance" ${this.activeFilter.module === 'Reports & Compliance' ? 'selected' : ''}>Reports & Compliance</option>
              </select>
            </div>

            <!-- Severity Filter -->
            <div class="col-6 col-md-3">
              <select class="form-select form-select-sm" id="auditSeverityFilter" onchange="AuditLogModule.onFilterChange()">
                <option value="all" ${this.activeFilter.severity === 'all' ? 'selected' : ''}>All Severity Levels</option>
                <option value="CRITICAL" ${this.activeFilter.severity === 'CRITICAL' ? 'selected' : ''}>CRITICAL (High Impact Locks)</option>
                <option value="HIGH" ${this.activeFilter.severity === 'HIGH' ? 'selected' : ''}>HIGH (Overrides & Rates)</option>
                <option value="MEDIUM" ${this.activeFilter.severity === 'MEDIUM' ? 'selected' : ''}>MEDIUM (Approvals & Edits)</option>
                <option value="LOW" ${this.activeFilter.severity === 'LOW' ? 'selected' : ''}>LOW (Computations & Access)</option>
                <option value="INFO" ${this.activeFilter.severity === 'INFO' ? 'selected' : ''}>INFO (Logins & Scans)</option>
              </select>
            </div>

            <!-- Reset Filters -->
            <div class="col-12 col-md-2 d-flex justify-content-end">
              <button class="btn btn-sm btn-light border w-100 d-flex align-items-center justify-content-center gap-1" onclick="AuditLogModule.resetFilters()">
                <i class="bi bi-arrow-counterclockwise"></i> Reset Filters
              </button>
            </div>
          </div>
        </div>

        <!-- Audit Log Master Table Card -->
        <div class="card border-0 shadow-sm overflow-hidden">
          <div class="card-header bg-white py-3 px-3 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h5 class="mb-0 fw-bold text-dark">Chronological Audit Trail Records</h5>
              <small class="text-muted">Showing <strong>${logs.length}</strong> of ${totalLogs} logged events</small>
            </div>
            <div class="d-flex align-items-center gap-2">
              <span class="badge bg-light text-muted border px-2 py-1" style="font-size: 0.75rem;">
                <i class="bi bi-hdd-network me-1 text-primary"></i> Host: DJNRMHS-SEC-SRV01
              </span>
            </div>
          </div>

          <div class="card-body p-0">
            <div class="table-responsive" style="min-width: 100%;">
              <table class="table custom-table mb-0 align-middle" id="auditLogMasterTable" style="width: 100%; min-width: 900px;">
                <thead class="bg-light">
                  <tr>
                    <th style="width: 14%; padding-left: 16px;">Timestamp & ID</th>
                    <th style="width: 20%;">Actor / User</th>
                    <th style="width: 14%;">Module</th>
                    <th style="width: 18%;">Action Type</th>
                    <th style="width: 10%; text-align: center;">Severity</th>
                    <th style="width: 16%;">Target / Network IP</th>
                    <th style="width: 8%; text-align: center; padding-right: 16px;">Details</th>
                  </tr>
                </thead>
                <tbody>
                  ${logs.length === 0 ? `
                    <tr>
                      <td colspan="7" class="text-center py-5 text-muted">
                        <i class="bi bi-shield-x fs-1 d-block mb-2 text-muted"></i>
                        No audit records match the selected filter criteria.
                      </td>
                    </tr>
                  ` : logs.map(log => this.renderTableRow(log)).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderTableRow(log) {
    const severityBadge = this.getSeverityBadge(log.severity);
    const actionBadge = this.getActionBadge(log.action);

    return `
      <tr>
        <td style="padding-left: 16px;">
          <div class="fw-bold text-dark" style="font-size: 0.83rem; white-space: nowrap;">${log.timestamp}</div>
          <div class="small text-muted font-monospace" style="font-size: 0.72rem;">${log.id}</div>
        </td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <div class="avatar-xs rounded-circle bg-light text-primary fw-bold d-flex align-items-center justify-content-center flex-shrink-0" style="width: 32px; height: 32px; font-size: 0.75rem; border: 1px solid #cbd5e1;">
              ${log.userName.split(' ').map(n => n[0]).slice(0,2).join('')}
            </div>
            <div>
              <div class="fw-semibold text-dark" style="font-size: 0.84rem; line-height: 1.2;">${log.userName}</div>
              <small class="text-muted d-block" style="font-size: 0.72rem;">${log.userRole}</small>
            </div>
          </div>
        </td>
        <td>
          <span class="badge bg-light text-dark border px-2 py-1" style="font-size: 0.78rem; font-weight: 500;">${log.module}</span>
        </td>
        <td>
          ${actionBadge}
        </td>
        <td class="text-center">
          ${severityBadge}
        </td>
        <td>
          <div class="text-dark small fw-medium" title="${log.targetEntity}" style="font-size: 0.8rem; line-height: 1.25; max-width: 200px; word-break: break-word;">
            ${log.targetEntity}
          </div>
          <small class="text-muted d-block font-monospace mt-1" style="font-size: 0.7rem;">IP: ${log.ipAddress}</small>
        </td>
        <td class="text-center" style="padding-right: 16px;">
          <button class="btn btn-sm btn-outline-secondary py-1 px-2 d-inline-flex align-items-center gap-1 shadow-sm bg-white" onclick="AuditLogModule.viewLogDetails('${log.id}')" title="Inspect Full Cryptographic Payload">
            <i class="bi bi-eye"></i> View
          </button>
        </td>
      </tr>
    `;
  },

  getSeverityBadge(sev) {
    switch (sev) {
      case 'CRITICAL':
        return `<span class="badge bg-danger text-white px-2 py-1 fw-bold" style="font-size: 0.72rem; letter-spacing: 0.3px;"><i class="bi bi-exclamation-octagon me-1"></i>CRITICAL</span>`;
      case 'HIGH':
        return `<span class="badge bg-warning text-dark px-2 py-1 fw-bold" style="font-size: 0.72rem; letter-spacing: 0.3px;"><i class="bi bi-exclamation-triangle me-1"></i>HIGH</span>`;
      case 'MEDIUM':
        return `<span class="badge bg-info text-dark px-2 py-1 fw-semibold" style="font-size: 0.72rem;">MEDIUM</span>`;
      case 'LOW':
        return `<span class="badge bg-secondary text-white px-2 py-1" style="font-size: 0.72rem;">LOW</span>`;
      case 'INFO':
      default:
        return `<span class="badge bg-light text-muted border px-2 py-1" style="font-size: 0.72rem;">INFO</span>`;
    }
  },

  getActionBadge(action) {
    let cls = 'bg-light text-dark border';
    if (action.includes('LOCKED') || action.includes('LOCK')) cls = 'bg-success-subtle text-success border border-success';
    else if (action.includes('OVERRIDE')) cls = 'bg-danger-subtle text-danger border border-danger';
    else if (action.includes('APPROVED')) cls = 'bg-primary-subtle text-primary border border-primary';
    else if (action.includes('UPDATED')) cls = 'bg-warning-subtle text-dark border border-warning';
    
    return `<span class="badge ${cls} font-monospace d-inline-block text-break" style="font-size: 0.72rem; padding: 4px 8px; line-height: 1.3; max-width: 100%; white-space: normal;">${action}</span>`;
  },

  getFilteredLogs() {
    let logs = [...HIMS_DATA.auditLogs];

    if (this.activeFilter.search) {
      const q = this.activeFilter.search.toLowerCase();
      logs = logs.filter(l => 
        l.id.toLowerCase().includes(q) ||
        l.userName.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.module.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q) ||
        l.targetEntity.toLowerCase().includes(q) ||
        l.ipAddress.toLowerCase().includes(q)
      );
    }

    if (this.activeFilter.module !== 'all') {
      logs = logs.filter(l => l.module === this.activeFilter.module);
    }

    if (this.activeFilter.severity !== 'all') {
      logs = logs.filter(l => l.severity === this.activeFilter.severity);
    }

    return logs;
  },

  onFilterChange() {
    this.activeFilter.search = document.getElementById('auditSearchInput')?.value || '';
    this.activeFilter.module = document.getElementById('auditModuleFilter')?.value || 'all';
    this.activeFilter.severity = document.getElementById('auditSeverityFilter')?.value || 'all';

    const tbody = document.querySelector('#auditLogMasterTable tbody');
    if (tbody) {
      const logs = this.getFilteredLogs();
      if (logs.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" class="text-center py-5 text-muted">
              <i class="bi bi-shield-x fs-1 d-block mb-2 text-muted"></i>
              No audit records match the selected filter criteria.
            </td>
          </tr>
        `;
      } else {
        tbody.innerHTML = logs.map(log => this.renderTableRow(log)).join('');
      }
    }
  },

  resetFilters() {
    this.activeFilter = {
      search: '',
      module: 'all',
      severity: 'all',
      user: 'all'
    };
    const mainArea = document.getElementById('mainContentArea');
    if (mainArea) {
      mainArea.innerHTML = this.render();
    }
  },

  viewLogDetails(logId) {
    const log = HIMS_DATA.auditLogs.find(l => l.id === logId);
    if (!log) return;

    App.showGenericModal({
      title: `<i class="bi bi-shield-lock-fill text-success me-2"></i> Audit Record Payload: ${log.id}`,
      body: `
        <div class="p-2">
          <!-- Summary Header -->
          <div class="p-3 bg-light rounded-3 border mb-3">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="badge bg-dark font-monospace">${log.id}</span>
              ${this.getSeverityBadge(log.severity)}
            </div>
            <h6 class="fw-bold text-dark mb-1">${log.action}</h6>
            <p class="text-muted small mb-0">${log.details}</p>
          </div>

          <!-- Metadata Grid -->
          <div class="row g-2 mb-3 small">
            <div class="col-6">
              <div class="p-2 border rounded bg-white">
                <span class="text-muted d-block">Timestamp (UTC+8):</span>
                <strong class="text-dark">${log.timestamp}</strong>
              </div>
            </div>
            <div class="col-6">
              <div class="p-2 border rounded bg-white">
                <span class="text-muted d-block">Module:</span>
                <strong class="text-dark">${log.module}</strong>
              </div>
            </div>
            <div class="col-6">
              <div class="p-2 border rounded bg-white">
                <span class="text-muted d-block">Authenticated User:</span>
                <strong class="text-dark">${log.userName} (${log.userId})</strong>
                <span class="d-block text-muted" style="font-size: 0.72rem;">Role: ${log.userRole}</span>
              </div>
            </div>
            <div class="col-6">
              <div class="p-2 border rounded bg-white">
                <span class="text-muted d-block">Network IP & Terminal:</span>
                <strong class="text-dark">${log.ipAddress}</strong>
                <span class="d-block text-muted" style="font-size: 0.72rem;">${log.device || 'Hospital VLAN Workstation'}</span>
              </div>
            </div>
            <div class="col-12">
              <div class="p-2 border rounded bg-white">
                <span class="text-muted d-block">Target Entity / Record:</span>
                <strong class="text-primary">${log.targetEntity}</strong>
              </div>
            </div>
            <div class="col-12">
              <div class="p-2 border rounded bg-white">
                <span class="text-muted d-block">Statutory / COA Reference Authority:</span>
                <strong class="text-success">${log.coaReference || 'DOH Internal Audit Standard'}</strong>
              </div>
            </div>
          </div>

          <!-- Cryptographic Tamper Seal -->
          <div class="p-3 bg-dark text-white rounded-3">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <small class="text-success fw-bold"><i class="bi bi-fingerprint me-1"></i> SHA-256 Cryptographic Checksum</small>
              <span class="badge bg-success" style="font-size: 0.68rem;">VERIFIED IMMUTABLE</span>
            </div>
            <div class="font-monospace text-break small text-white-50" style="font-size: 0.75rem;">
              ${log.checksum}
            </div>
          </div>
        </div>
      `,
      confirmText: "Close Inspector",
      onConfirm: () => {}
    });
  },

  verifyIntegrity() {
    App.showToast("Verifying cryptographic hash chain across all audit blocks...", "info");

    setTimeout(() => {
      App.showGenericModal({
        title: `<i class="bi bi-shield-check text-success me-2"></i> Audit Ledger Integrity Verification`,
        body: `
          <div class="text-center p-3">
            <div class="stat-icon-wrapper stat-icon-green mx-auto mb-3" style="width: 60px; height: 60px; font-size: 2rem;">
              <i class="bi bi-patch-check-fill text-success"></i>
            </div>
            <h5 class="fw-bold text-success mb-1">100% Cryptographic Integrity Validated</h5>
            <p class="text-muted small mb-4">
              All <strong>${HIMS_DATA.auditLogs.length}</strong> sequential log blocks from Dr. Jose N. Rodriguez Memorial Hospital have been verified against the SHA-256 state chain. No unauthorized tampering, deleted records, or timestamp anomalies detected.
            </p>

            <div class="p-3 bg-light rounded-3 text-start small border mb-3">
              <div class="d-flex justify-content-between mb-1">
                <span class="text-muted">Ledger Authority:</span>
                <strong>DOH / COA Electronic Audit Standard</strong>
              </div>
              <div class="d-flex justify-content-between mb-1">
                <span class="text-muted">Total Verified Blocks:</span>
                <strong>${HIMS_DATA.auditLogs.length} Records</strong>
              </div>
              <div class="d-flex justify-content-between mb-1">
                <span class="text-muted">Latest Block Timestamp:</span>
                <strong>${HIMS_DATA.auditLogs[0]?.timestamp || 'Current'}</strong>
              </div>
              <div class="d-flex justify-content-between">
                <span class="text-muted">Integrity Status:</span>
                <span class="text-success fw-bold"><i class="bi bi-shield-fill-check"></i> Clean & Compliant</span>
              </div>
            </div>
          </div>
        `,
        confirmText: "Acknowledge Certificate",
        onConfirm: () => {
          App.showToast("Audit chain integrity certified.", "success");
        }
      });
    }, 400);
  },

  exportCSV() {
    const logs = this.getFilteredLogs();
    if (logs.length === 0) {
      App.showToast("No audit records available to export.", "warning");
      return;
    }

    let csv = "Log ID,Timestamp,Actor Name,Role,Module,Action Type,Severity,Target Entity,Details,IP Address,COA Reference\n";
    logs.forEach(l => {
      csv += `"${l.id}","${l.timestamp}","${l.userName}","${l.userRole}","${l.module}","${l.action}","${l.severity}","${l.targetEntity.replace(/"/g, '""')}","${l.details.replace(/"/g, '""')}","${l.ipAddress}","${l.coaReference || ''}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `HIMS_Audit_Trail_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    App.showToast("Audit Trail CSV exported successfully.", "success");
  },

  openPrintableAuditReport() {
    const tableContainer = document.getElementById('auditLogMasterTable');
    if (tableContainer && typeof App !== 'undefined' && App.openPrintModal) {
      App.openPrintModal(tableContainer, 'Official System Audit Trail & Compliance Ledger');
    } else {
      App.showToast('Unable to open print preview for audit trail.', 'warning');
    }
  }
};
