import { useMemo } from "react";
import { useAppointmentsWithDetails } from "../appointments/hooks";
import { normalizeAppointmentWithDetails } from "../appointments/normalize";
import { useStaffWithPerson } from "../staff/hooks";
import { normalizeStaffWithPerson } from "../staff/normalize";
import { usePatientsWithPerson } from "../patients/hooks";
import { normalizePatientWithPerson } from "../patients/normalize";

function formatDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("it-IT", { day: "2-digit", month: "short" });
}

function formatTime(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
}

export default function Dashboard() {
  const appt = useAppointmentsWithDetails();
  const staff = useStaffWithPerson();
  const patients = usePatientsWithPerson();

  const patientRows = useMemo(
    () => (patients.data ?? []).map((row) => normalizePatientWithPerson(row)),
    [patients.data]
  );
  const staffRows = useMemo(
    () => (staff.data ?? []).map((row) => normalizeStaffWithPerson(row)),
    [staff.data]
  );
  const appointmentRows = useMemo(
    () => (appt.data ?? []).map((row) => normalizeAppointmentWithDetails(row)),
    [appt.data]
  );

  const apptCount = appointmentRows.length;
  const staffCount = staffRows.length;
  const patientsCount = patientRows.length;

  const apptWithDates = useMemo(() => {
    return appointmentRows
      .map((row) => {
        const startDate = row.startAt ? new Date(row.startAt) : null;
        return { ...row, startDate };
      })
      .filter((row) => row.startDate && !Number.isNaN(row.startDate.getTime()));
  }, [appointmentRows]);

  const upcoming = useMemo(() => {
    const now = new Date();
    const ordered = apptWithDates
      .filter((row) => row.startDate >= now)
      .sort((a, b) => a.startDate - b.startDate);
    if (ordered.length) return ordered.slice(0, 5);
    return apptWithDates.slice().sort((a, b) => a.startDate - b.startDate).slice(0, 5);
  }, [apptWithDates]);

  const genderStats = useMemo(() => {
    const counts = { male: 0, female: 0, other: 0, unknown: 0 };
    patientRows.forEach((p) => {
      const g = String(p.gender || "").toLowerCase();
      if (g.startsWith("m")) counts.male += 1;
      else if (g.startsWith("f")) counts.female += 1;
      else if (g) counts.other += 1;
      else counts.unknown += 1;
    });
    return counts;
  }, [patientRows]);

  const genderTotal =
    genderStats.male + genderStats.female + genderStats.other + genderStats.unknown;
  const malePercent = genderTotal
    ? Math.round((genderStats.male / genderTotal) * 100)
    : 0;

  const trend = useMemo(() => {
    const now = new Date();
    const buckets = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      buckets.push({
        key,
        label: d.toLocaleDateString("it-IT", { month: "short" }),
        count: 0,
      });
    }
    const index = new Map(buckets.map((b) => [b.key, b]));
    apptWithDates.forEach((row) => {
      const d = row.startDate;
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const bucket = index.get(key);
      if (bucket) bucket.count += 1;
    });
    return buckets;
  }, [apptWithDates]);

  const trendMax = Math.max(1, ...trend.map((t) => t.count));
  const trendPoints = trend
    .map((t, i) => {
      const x = trend.length === 1 ? 50 : (i / (trend.length - 1)) * 100;
      const y = 100 - (t.count / trendMax) * 100;
      return `${x},${y}`;
    })
    .join(" ");

  const weekStats = useMemo(() => {
    const now = new Date();
    const buckets = [];
    const counts = new Map();
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("it-IT", { weekday: "short" });
      buckets.push({ key, label, count: 0 });
      counts.set(key, buckets[buckets.length - 1]);
    }
    apptWithDates.forEach((row) => {
      const key = row.startDate.toISOString().slice(0, 10);
      const bucket = counts.get(key);
      if (bucket) bucket.count += 1;
    });
    const total = buckets.reduce((sum, b) => sum + b.count, 0);
    const avg = buckets.length ? Math.round((total / buckets.length) * 10) / 10 : 0;
    return { buckets, total, avg };
  }, [apptWithDates]);

  const thisMonthCount = useMemo(() => {
    const now = new Date();
    return apptWithDates.filter(
      (row) =>
        row.startDate.getFullYear() === now.getFullYear() &&
        row.startDate.getMonth() === now.getMonth()
    ).length;
  }, [apptWithDates]);

  const staffById = useMemo(() => {
    const map = new Map();
    staffRows.forEach((s) => {
      const id = s.personId ?? s.id;
      if (id) map.set(id, s);
    });
    return map;
  }, [staffRows]);

  const topStaff = useMemo(() => {
    const counts = new Map();
    apptWithDates.forEach((row) => {
      if (!row.staffId) return;
      counts.set(row.staffId, (counts.get(row.staffId) ?? 0) + 1);
    });
    let bestId = null;
    let bestCount = -1;
    counts.forEach((count, id) => {
      if (count > bestCount) {
        bestCount = count;
        bestId = id;
      }
    });
    const fallback = staffRows[0] ?? null;
    const info = bestId ? staffById.get(bestId) : fallback;
    return {
      info,
      count: bestCount > 0 ? bestCount : apptCount,
    };
  }, [apptWithDates, apptCount, staffById, staffRows]);

  const recentPatients = useMemo(() => {
    return patientRows.slice(0, 4);
  }, [patientRows]);

  return (
    <div className="dashGrid">
      <section className="card dashIntro">
        <div>
          <div className="dashHello">Hello!</div>
          <div className="dashSub">
            Dashboard aggiornata con i dati reali di pazienti, staff e appuntamenti.
          </div>
        </div>
        <div className="dashStatRow">
          <div className="dashStat">
            <div className="dashStatLabel">Patients</div>
            <div className="dashStatValue">
              {patients.isLoading ? "..." : patientsCount}
            </div>
          </div>
          <div className="dashStat">
            <div className="dashStatLabel">Staff</div>
            <div className="dashStatValue">{staff.isLoading ? "..." : staffCount}</div>
          </div>
          <div className="dashStat">
            <div className="dashStatLabel">Appointments</div>
            <div className="dashStatValue">{appt.isLoading ? "..." : apptCount}</div>
          </div>
        </div>
      </section>

      <section className="card dashTrend">
        <div className="dashCardHeader">
          <div>
            <div className="cardTitle">Appointments Trend</div>
            <div className="dashCardTitle">Ultimi 6 mesi</div>
          </div>
          <span className="dashTag">monthly</span>
        </div>
        <div className="dashSpark">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <polyline points={trendPoints} className="dashSparkLine" />
          </svg>
        </div>
        <div className="dashSparkLabels">
          {trend.map((t) => (
            <span key={t.key}>{t.label}</span>
          ))}
        </div>
        <div className="dashMiniStats">
          <div>
            <div className="dashMiniLabel">This week</div>
            <div className="dashMiniValue">{weekStats.total}</div>
          </div>
          <div>
            <div className="dashMiniLabel">This month</div>
            <div className="dashMiniValue">{thisMonthCount}</div>
          </div>
        </div>
      </section>

      <section className="card dashDuty">
        <div className="dashCardHeader">
          <div>
            <div className="cardTitle">Workload</div>
            <div className="dashCardTitle">Last 7 days</div>
          </div>
          <span className="dashTag">weekly</span>
        </div>
        <div className="dashWeek">
          {weekStats.buckets.map((b) => (
            <div key={b.key} className="dashWeekItem">
              <div className="dashWeekBar">
                <span style={{ height: `${Math.min(100, b.count * 20)}%` }} />
              </div>
              <div className="dashWeekLabel">{b.label}</div>
            </div>
          ))}
        </div>
        <div className="dashWeekFooter">
          <span>Avg/day</span>
          <strong>{weekStats.avg}</strong>
        </div>
      </section>

      <section className="card dashGender">
        <div className="dashCardHeader">
          <div>
            <div className="cardTitle">Patient Gender</div>
            <div className="dashCardTitle">Distribuzione</div>
          </div>
          <span className="dashTag">live</span>
        </div>
        <div className="dashDonutWrap">
          <svg viewBox="0 0 120 120" className="dashDonut">
            <circle cx="60" cy="60" r="46" className="dashDonutBg" />
            <circle
              cx="60"
              cy="60"
              r="46"
              className="dashDonutValue"
              style={{
                strokeDasharray: `${malePercent} ${100 - malePercent}`,
              }}
            />
          </svg>
          <div className="dashDonutCenter">
            <div className="dashDonutValueText">{malePercent}%</div>
            <small>male</small>
          </div>
        </div>
        <div className="dashLegend">
          <div>
            <span className="dashLegendDot male" /> Male
            <strong>{genderStats.male}</strong>
          </div>
          <div>
            <span className="dashLegendDot female" /> Female
            <strong>{genderStats.female}</strong>
          </div>
          <div>
            <span className="dashLegendDot other" /> Other
            <strong>{genderStats.other + genderStats.unknown}</strong>
          </div>
        </div>
      </section>

      <section className="card dashUpcoming">
        <div className="dashCardHeader">
          <div>
            <div className="cardTitle">Upcoming Appointment</div>
            <div className="dashCardTitle">Prossimi appuntamenti</div>
          </div>
          <span className="dashTag good">live</span>
        </div>
        {appt.error ? (
          <div className="dashError">
            {appt.error?.response?.data?.detail ||
              "Errore nel caricamento appuntamenti"}
          </div>
        ) : (
          <div className="dashList">
            {upcoming.map((row, idx) => {
              const status = row.status ?? "scheduled";
              const badgeClass =
                status === "completed"
                  ? "good"
                  : status === "cancelled"
                  ? "bad"
                  : "warn";
              return (
                <div key={row.id ?? idx} className="dashListItem">
                  <div>
                    <div className="dashListName">
                      {row.patientName || "Patient"}
                    </div>
                    <div className="dashListSub">
                      {row.staffName || "Staff"} · {formatDate(row.startAt)}
                    </div>
                  </div>
                  <div className="dashListRight">
                    <div className="dashListTime">{formatTime(row.startAt)}</div>
                    <span className={`badge ${badgeClass}`}>{status}</span>
                  </div>
                </div>
              );
            })}
            {upcoming.length === 0 ? (
              <div className="dashEmpty">Nessun appuntamento disponibile.</div>
            ) : null}
          </div>
        )}
      </section>

      <section className="card dashProfile">
        <div className="dashCardHeader">
          <div>
            <div className="cardTitle">Profile</div>
            <div className="dashCardTitle">Staff highlight</div>
          </div>
        </div>
        <div className="dashProfileAvatar" />
        <div className="dashProfileName">
          {topStaff.info?.fullName || "Staff"}{" "}
        </div>
        <div className="dashProfileRole">
          {topStaff.info?.role || topStaff.info?.category || "Staff member"}
        </div>
        <div className="dashProfileStats">
          <div>
            <div className="dashMiniLabel">Appointments</div>
            <div className="dashMiniValue">{topStaff.count}</div>
          </div>
          <div>
            <div className="dashMiniLabel">Patients</div>
            <div className="dashMiniValue">{patientsCount}</div>
          </div>
        </div>
      </section>

      <section className="card dashFiles">
        <div className="dashCardHeader">
          <div>
            <div className="cardTitle">Patient File</div>
            <div className="dashCardTitle">Ultimi inseriti</div>
          </div>
          <span className="dashTag">view</span>
        </div>
        <div className="dashFileList">
          {recentPatients.map((p, idx) => (
            <div key={p.id ?? idx} className="dashFileItem">
              <span className="dashFileDot" />
              <div>
                <div className="dashFileName">{p.fullName || "Paziente"}</div>
                <div className="dashFileMeta">
                  {p.fiscalCode ? `CF ${p.fiscalCode}` : "N/D"}
                </div>
              </div>
            </div>
          ))}
          {recentPatients.length === 0 ? (
            <div className="dashEmpty">Nessun paziente disponibile.</div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
