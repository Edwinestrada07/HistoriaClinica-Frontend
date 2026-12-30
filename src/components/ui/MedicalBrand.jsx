function MedicalBrand({ className = "" }) {
    return (
        <div className={`medical-brand ${className}`.trim()}>
            <span className="medical-brand__icon" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none" className="h-6 w-6">
                    <path d="M13 5h6v8h8v6h-8v8h-6v-8H5v-6h8V5Z" fill="currentColor" />
                </svg>
            </span>
            <span className="medical-brand__copy">
                <span className="medical-brand__name">Centro Médico</span>
                <span className="medical-brand__descriptor">Historia clínica electrónica</span>
            </span>
        </div>
    );
}

export default MedicalBrand;
