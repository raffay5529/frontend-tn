"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import DashboardHeader from "../../components/dashboard/DashboardHeader";
import DataTable from "../../components/dashboard/DataTable";
import StatusBadge from "../../components/dashboard/StatusBadge";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Modal from "../../components/common/Modal";
import Pagination from "../../components/common/Pagination";
import Loader from "../../components/common/Loader";
import { TableSkeleton } from "../../components/common/Skeleton";
import paymentPlanService from "../../services/paymentPlanService";

const PAGE_SIZE = 10;

const PLAN_STATUS_OPTIONS = [
  { value: "all", label: "All Plans" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const formatAmount = (amount, currency = "PKR") =>
  `${currency} ${Number(amount || 0).toLocaleString("en-US")}`;

const displayDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
};

const installmentBadge = (status) => {
  const map = {
    paid: { status: "Paid", variant: "success" },
    pending: { status: "Pending", variant: "gold" },
    overdue: { status: "Overdue", variant: "danger" },
    failed: { status: "Failed", variant: "danger" },
    refunded: { status: "Refunded", variant: "muted" },
  };
  const item = map[status] || { status: status || "Pending", variant: "gold" };
  return <StatusBadge status={item.status} variant={item.variant} />;
};

export default function ManagePaymentPlans() {
  const [plans, setPlans] = useState([]);
  const [summary, setSummary] = useState(null);
  const [properties, setProperties] = useState([]);
  const [propertyFilter, setPropertyFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const requestId = useRef(0);

  const [saving, setSaving] = useState(false);

  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusForm, setStatusForm] = useState({ status: "failed", notes: "" });
  const [statusError, setStatusError] = useState("");
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [payoutForm, setPayoutForm] = useState({ status: "processing", transactionReference: "", amount: "", notes: "" });
  const [payoutError, setPayoutError] = useState("");

  const loadPlans = useCallback(async () => {
    const activeRequest = ++requestId.current;
    setLoading(true);
    setError("");
    try {
      const response = await paymentPlanService.list({
        page,
        limit: PAGE_SIZE,
        status: statusFilter === "all" ? undefined : statusFilter,
        property: propertyFilter === "all" ? undefined : propertyFilter,
      });
      if (!response?.success) {
        throw new Error(response?.message || "Unable to load payment plans.");
      }
      if (activeRequest !== requestId.current) return;
      setPlans(Array.isArray(response.plans) ? response.plans : []);
      setTotalPages(Math.max(1, response.pagination?.totalPages || 1));
    } catch (loadError) {
      if (activeRequest !== requestId.current) return;
      setError(loadError?.data?.message || loadError?.message || "Unable to load payment plans.");
    } finally {
      if (activeRequest === requestId.current) setLoading(false);
    }
  }, [page, statusFilter, propertyFilter]);

  const loadSummary = useCallback(async () => {
    try {
      const response = await paymentPlanService.getReportSummary({
        property: propertyFilter === "all" ? undefined : propertyFilter,
      });
      if (response?.success) setSummary(response.summary);
    } catch {
      // summary is optional
    }
  }, [propertyFilter]);

  const loadProperties = useCallback(async () => {
    try {
      const response = await paymentPlanService.getPlanProperties();
      if (response?.success && Array.isArray(response.properties)) {
        setProperties(response.properties);
      }
    } catch {
      // dropdown is optional; plans still work without it
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      loadPlans();
      loadSummary();
      loadProperties();
    });
    return () => {
      active = false;
    };
  }, [loadPlans, loadSummary, loadProperties]);

  const openDetail = async (plan) => {
    setDetailLoading(true);
    setDetail(plan);
    try {
      const response = await paymentPlanService.get(plan._id);
      if (response?.success && response.plan) setDetail(response.plan);
    } catch {
      // keep list data
    } finally {
      setDetailLoading(false);
    }
  };

  const handleInstallmentStatus = async (event) => {
    event.preventDefault();
    if (!statusTarget || saving) return;
    setSaving(true);
    setStatusError("");
    try {
      const response = await paymentPlanService.updateInstallmentStatus(detail._id, statusTarget._id, {
        status: statusForm.status,
        notes: statusForm.notes,
      });
      if (!response?.success) {
        throw new Error(response?.message || "Unable to update installment.");
      }
      setDetail(response.plan);
      setStatusTarget(null);
      setSuccess(response.message || "Installment updated.");
      await Promise.all([loadPlans(), loadSummary()]);
    } catch (statusErr) {
      setStatusError(statusErr?.data?.message || statusErr?.message || "Unable to update installment.");
    } finally {
      setSaving(false);
    }
  };

  const handlePayout = async (event) => {
    event.preventDefault();
    if (!detail || saving) return;
    if (payoutForm.status === "paid" && !payoutForm.transactionReference.trim()) {
      setPayoutError("Transaction reference is required to mark payout as paid.");
      return;
    }
    setSaving(true);
    setPayoutError("");
    try {
      const payload = {
        status: payoutForm.status,
        transactionReference: payoutForm.transactionReference,
        notes: payoutForm.notes,
      };
      if (payoutForm.amount) payload.amount = Number(payoutForm.amount);
      const response = await paymentPlanService.updatePayout(detail._id, payload);
      if (!response?.success) {
        throw new Error(response?.message || "Unable to update payout.");
      }
      setDetail(response.plan);
      setPayoutOpen(false);
      setSuccess(response.message || "Payout updated.");
      await Promise.all([loadPlans(), loadSummary()]);
    } catch (payoutErr) {
      setPayoutError(payoutErr?.data?.message || payoutErr?.message || "Unable to update payout.");
    } finally {
      setSaving(false);
    }
  };

  const selectedProperty =
    propertyFilter === "all"
      ? null
      : properties.find((p) => String(p._id) === String(propertyFilter)) || null;

  const statsScopeLabel =
    propertyFilter === "all"
      ? "All Properties"
      : selectedProperty
        ? selectedProperty.location?.city
          ? `${selectedProperty.title} — ${selectedProperty.location.city}`
          : selectedProperty.title
        : "Selected Property";

  const installmentStats = summary?.installments || {};
  const installmentTotal =
    (installmentStats.paid || 0) +
    (installmentStats.pending || 0) +
    (installmentStats.overdue || 0) +
    (installmentStats.failed || 0) +
    (installmentStats.refunded || 0);

  const columns = [
    {
      key: "property",
      label: "Property",
      render: (row) => (
        <div
          role="button"
          tabIndex={0}
          title="Show payment plans for this property"
          style={{ cursor: "pointer" }}
          onClick={() => {
            if (row.property?._id) {
              setPage(1);
              setPropertyFilter(String(row.property._id));
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && row.property?._id) {
              setPage(1);
              setPropertyFilter(String(row.property._id));
            }
          }}
        >
          <div className="tn-admin-cell-title">{row.property?.title || "—"}</div>
          <div className="tn-admin-cell-sub">{row.property?.location?.city || ""}</div>
        </div>
      ),
    },
    {
      key: "buyer",
      label: "Buyer",
      render: (row) => (
        <div>
          <div className="tn-admin-cell-title">{row.buyer?.name || "—"}</div>
          <div className="tn-admin-cell-sub">{row.buyer?.email || ""}</div>
        </div>
      ),
    },
    {
      key: "seller",
      label: "Seller",
      render: (row) => row.seller?.name || "—",
    },
    {
      key: "agent",
      label: "Agent",
      render: (row) => row.agent?.name || "—",
    },
    {
      key: "totalAmount",
      label: "Total",
      render: (row) => formatAmount(row.totalAmount, row.currency),
    },
    {
      key: "progress",
      label: "Paid / Remaining",
      render: (row) =>
        `${formatAmount(row.summary?.paidTotal, row.currency)} / ${formatAmount(row.summary?.remainingBalance, row.currency)}`,
    },
    {
      key: "installments",
      label: "Installments",
      render: (row) =>
        `${row.summary?.paidCount || 0}/${row.summary?.installmentCount || 0} • ${row.summary?.completionPercent || 0}%`,
    },
    {
      key: "nextDueDate",
      label: "Next Due",
      render: (row) => displayDate(row.summary?.nextDueDate),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge status={row.status || "active"} />,
    },
    {
      key: "actions",
      label: "",
      align: "right",
      render: (row) => (
        <button type="button" className="tn-link-btn" onClick={() => openDetail(row)}>
          Manage
        </button>
      ),
    },
  ];

  return (
    <div className="tn-admin-page">
      <DashboardHeader
        breadcrumb="Admin Control Panel"
        title="Payment Plans"
        subtitle="Monitor agreed payment plans, review buyer proofs under Payments, and manage seller payouts."
      />

      {summary && (
        <section className="tn-payment-stats" aria-label="Payment statistics">
          <div className="tn-payment-stats-header">
            <h3 className="tn-payment-stats-title">Payment Statistics</h3>
            <span className="tn-payment-stats-scope">{statsScopeLabel}</span>
          </div>

          <div className="tn-payment-stats-grid">
            {[
              ...(propertyFilter === "all"
                ? []
                : [
                    {
                      label: "Total Contracted",
                      value: formatAmount(summary.totalContracted),
                      variant: "accent",
                    },
                    {
                      label: "Collected",
                      value: formatAmount(summary.totalCollected),
                      variant: "success",
                    },
                    {
                      label: "Remaining",
                      value: formatAmount(summary.totalRemaining),
                      variant: "accent",
                    },
                    {
                      label: "Overdue",
                      value: formatAmount(summary.totalOverdue),
                      variant: "danger",
                    },
                  ]),
              { label: "Active Plans", value: summary.activePlans ?? 0 },
              {
                label: "Completed Plans",
                value: summary.completedPlans ?? 0,
                variant: "success",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className={`tn-payment-stat-card${
                  stat.variant ? ` tn-payment-stat-card--${stat.variant}` : ""
                }`}
              >
                <span className="tn-payment-stat-label">{stat.label}</span>
                <strong className="tn-payment-stat-value">{stat.value}</strong>
              </div>
            ))}
          </div>

          {propertyFilter !== "all" && (
          <div className="tn-payment-installments">
            <h4 className="tn-payment-installments-title">Installment Breakdown</h4>
            {installmentTotal > 0 ? (
              <div className="tn-payment-installments-grid">
                {[
                  { label: "Total Installments", value: installmentTotal },
                  {
                    label: "Paid",
                    value: installmentStats.paid || 0,
                    variant: "paid",
                  },
                  {
                    label: "Pending",
                    value: installmentStats.pending || 0,
                  },
                  {
                    label: "Overdue",
                    value: installmentStats.overdue || 0,
                    variant: "overdue",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`tn-payment-installment-item${
                      item.variant ? ` tn-payment-installment-item--${item.variant}` : ""
                    }`}
                  >
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="tn-payment-installments-empty">
                {selectedProperty
                  ? "No installment schedules for this property — plans are settled as full payments or have no installments yet."
                  : "No installment schedules recorded yet."}
              </p>
            )}
          </div>
          )}
        </section>
      )}

      <div className="tn-admin-toolbar">
        <div className="tn-admin-filter-bar">
          <Select
            label="Property"
            name="propertyFilter"
            placeholder=""
            value={propertyFilter}
            onChange={(e) => {
              setPage(1);
              setPropertyFilter(e.target.value);
            }}
            options={[
              { value: "all", label: "All Properties" },
              ...properties.map((property) => ({
                value: String(property._id),
                label: property.location?.city
                  ? `${property.title} — ${property.location.city}`
                  : property.title,
              })),
            ]}
          />
          {PLAN_STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`tn-admin-filter-btn ${statusFilter === option.value ? "is-active" : ""}`}
              onClick={() => {
                setPage(1);
                setStatusFilter(option.value);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="tn-form-alert tn-form-alert--error" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="tn-form-alert tn-form-alert--success" role="status">
          {success}
        </div>
      )}

      {loading ? (
        <TableSkeleton columns={5} rows={5} />
      ) : (
        <DataTable
          columns={columns}
          data={plans}
          loading={loading}
          emptyTitle="No Payment Plans"
          emptyDescription="Payment plans appear here after buyers and sellers mutually approve an agreement."
        />
      )}
      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Plan detail modal */}
      <Modal
        isOpen={Boolean(detail)}
        onClose={() => !saving && setDetail(null)}
        title={detail?.property?.title || "Payment Plan"}
        subtitle={`${detail?.buyer?.name || "Buyer"} → ${detail?.seller?.name || "Seller"} • Agent: ${detail?.agent?.name || "—"}`}
        closeOnBackdrop={!saving}
      >
        {detailLoading && <Loader text="Loading details..." />}
        {detail && !detailLoading && (
          <div>
            <div className="tn-admin-modal-detail">
              <div className="tn-admin-modal-row">
                <span>Total / Paid / Remaining</span>
                <strong>
                  {formatAmount(detail.totalAmount, detail.currency)} /{" "}
                  {formatAmount(detail.summary?.paidTotal, detail.currency)} /{" "}
                  {formatAmount(detail.summary?.remainingBalance, detail.currency)}
                </strong>
              </div>
              <div className="tn-admin-modal-row">
                <span>Completion</span>
                <strong>{detail.summary?.completionPercent || 0}%</strong>
              </div>
              <div className="tn-admin-modal-row">
                <span>Next Due</span>
                <strong>{displayDate(detail.summary?.nextDueDate)}</strong>
              </div>
              <div className="tn-admin-modal-row">
                <span>Seller Payout</span>
                <strong>
                  {detail.sellerPayout?.status || "pending"} —{" "}
                  {formatAmount(detail.sellerPayout?.amount, detail.currency)}
                  {detail.sellerPayout?.transactionReference
                    ? ` (ref: ${detail.sellerPayout.transactionReference})`
                    : ""}
                </strong>
              </div>
            </div>

            <div className="tn-admin-row-actions" style={{ margin: "12px 0" }}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setPayoutForm({
                    status: detail.sellerPayout?.status || "processing",
                    transactionReference: detail.sellerPayout?.transactionReference || "",
                    amount: detail.sellerPayout?.amount ? String(detail.sellerPayout.amount) : "",
                    notes: detail.sellerPayout?.notes || "",
                  });
                  setPayoutError("");
                  setPayoutOpen(true);
                }}
                disabled={detail.status !== "completed"}
              >
                Manage Payout
              </Button>
            </div>

            {(() => {
              const installments = detail.installments || [];
              const isFullPayment =
                detail.agreement?.agreedProposal?.type === "full_payment" ||
                (installments.length === 1 &&
                  /full\s*payment/i.test(installments[0]?.label || ""));

              if (isFullPayment) {
                return (
                  <div className="tn-admin-modal-detail" style={{ marginTop: 8 }}>
                    <div className="tn-admin-modal-row">
                      <span>Payment Type</span>
                      <strong>Full Payment</strong>
                    </div>
                    <div className="tn-admin-modal-row">
                      <span>Amount</span>
                      <strong>{formatAmount(detail.totalAmount, detail.currency)}</strong>
                    </div>
                  </div>
                );
              }

              return (
                <>
                  <h4 style={{ margin: "8px 0" }}>Installments</h4>
                  {installments.length ? (
                    <table className="tn-table" style={{ width: "100%" }}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Label</th>
                  <th>Amount</th>
                  <th>Due</th>
                  <th>Status</th>
                  <th>Ref / Evidence</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(detail.installments || []).map((inst, index) => (
                  <tr key={inst._id || index}>
                    <td>{index + 1}</td>
                    <td>{inst.label || `Installment ${index + 1}`}</td>
                    <td>{formatAmount(inst.amount, detail.currency)}</td>
                    <td>{displayDate(inst.dueDate)}</td>
                    <td>{installmentBadge(inst.status)}</td>
                    <td>
                      <div className="tn-admin-cell-sub">
                        {inst.transactionReference || "—"}
                        {inst.evidence ? ` • ${inst.evidence}` : ""}
                      </div>
                    </td>
                    <td>
                      {inst.status !== "paid" && detail.status === "active" && (
                        <div className="tn-admin-row-actions">
                          <button
                            type="button"
                            className="tn-link-btn"
                            onClick={() => {
                              setStatusTarget(inst);
                              setStatusForm({ status: "failed", notes: "" });
                              setStatusError("");
                            }}
                          >
                            Status
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
                    </table>
                  ) : (
                    <p>No installment schedule is recorded.</p>
                  )}
                </>
              );
            })()}
          </div>
        )}
      </Modal>

      {/* Installment status modal */}
      <Modal
        isOpen={Boolean(statusTarget)}
        onClose={() => !saving && setStatusTarget(null)}
        title="Update Installment Status"
        subtitle={statusTarget ? `${statusTarget.label || "Installment"} — ${formatAmount(statusTarget.amount, detail?.currency)}` : ""}
        closeOnBackdrop={!saving}
      >
        <form className="tn-form" onSubmit={handleInstallmentStatus} noValidate>
          {statusError && (
            <div className="tn-form-alert tn-form-alert--error" role="alert">
              {statusError}
            </div>
          )}
          <Select
            label="Status"
            name="status"
            options={[
              { value: "failed", label: "Failed" },
              { value: "pending", label: "Reset to Pending" },
            ]}
            value={statusForm.status}
            onChange={(e) => setStatusForm((p) => ({ ...p, status: e.target.value }))}
            required
          />
          <div className="tn-form-field">
            <label className="tn-label" htmlFor="status-notes">Notes</label>
            <textarea
              id="status-notes"
              className="tn-input"
              rows="2"
              value={statusForm.notes}
              onChange={(e) => setStatusForm((p) => ({ ...p, notes: e.target.value }))}
            />
          </div>
          <div className="tn-form-actions">
            <Button type="button" variant="outline" onClick={() => setStatusTarget(null)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save
            </Button>
          </div>
        </form>
      </Modal>

      {/* Payout modal */}
      <Modal
        isOpen={payoutOpen}
        onClose={() => !saving && setPayoutOpen(false)}
        title="Seller Payout"
        subtitle="Manage the payout to the seller after plan completion."
        closeOnBackdrop={!saving}
      >
        <form className="tn-form" onSubmit={handlePayout} noValidate>
          {payoutError && (
            <div className="tn-form-alert tn-form-alert--error" role="alert">
              {payoutError}
            </div>
          )}
          <Select
            label="Payout Status"
            name="status"
            options={[
              { value: "pending", label: "Pending" },
              { value: "processing", label: "Processing" },
              { value: "paid", label: "Paid" },
            ]}
            value={payoutForm.status}
            onChange={(e) => setPayoutForm((p) => ({ ...p, status: e.target.value }))}
            required
          />
          <div className="tn-form-grid-2">
            <Input
              label="Amount (PKR)"
              type="number"
              name="amount"
              value={payoutForm.amount}
              onChange={(e) => setPayoutForm((p) => ({ ...p, amount: e.target.value }))}
            />
            <Input
              label="Transaction Reference"
              name="transactionReference"
              value={payoutForm.transactionReference}
              onChange={(e) => setPayoutForm((p) => ({ ...p, transactionReference: e.target.value }))}
              helperText="Required when marking as paid."
            />
          </div>
          <div className="tn-form-field">
            <label className="tn-label" htmlFor="payout-notes">Notes</label>
            <textarea
              id="payout-notes"
              className="tn-input"
              rows="2"
              value={payoutForm.notes}
              onChange={(e) => setPayoutForm((p) => ({ ...p, notes: e.target.value }))}
            />
          </div>
          <div className="tn-form-actions">
            <Button type="button" variant="outline" onClick={() => setPayoutOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save Payout
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
