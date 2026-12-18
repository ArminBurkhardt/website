import styles from './SectionHeading.module.css';

export function SectionHeading({
  index,
  label,
  id,
  count,
}: {
  index: string;
  label: string;
  id: string;
  /** Sample size of the section, set like a figure legend: `n = 5`. */
  count?: number;
}) {
  return (
    <div className={styles.wrap}>
      <span className={styles.rule} aria-hidden="true" />
      <span className={`mono ${styles.mark}`} aria-hidden="true">
        §{index}
      </span>
      <h2 id={id} className={styles.label}>
        {label}
      </h2>
      {count !== undefined && (
        <span className={`mono ${styles.count}`} aria-hidden="true">
          n = {count}
        </span>
      )}
    </div>
  );
}
