import {useEffect, useId, useRef, useState} from 'react'
import {ROASTS} from '../utils/format'
import {EMPTY_PRODUCT, validateProduct} from '../utils/product'

export default function ProductForm({ initialValues = EMPTY_PRODUCT, onSubmit, submitLabel = 'Save', onCancel }) {
    const [values, setValues] = useState({...EMPTY_PRODUCT, ...initialValues})
    const [errors, setErrors] = useState({})
    const [submitting, setSubmitting] = useState(false)
    const [serverError, setServerError] = useState(null)
    const formRef = useRef(null)
    const firstFieldRef = useRef(null)
    const id = useId()

    useEffect(() => {
        firstFieldRef.current?.focus()
    }, [])

    const handleChange = (e) => {
        const {name, value} = e.target
        setValues((v) => ({...v, [name]: value}))
        if (errors[name]) setErrors((errs) => ({...errs, [name]: undefined}))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const found = validateProduct(values)
        setErrors(found)
        const firstInvalid = Object.keys(found)[0]
        if (firstInvalid) {
            formRef.current?.elements[firstInvalid]?.focus()
            return
        }
        setSubmitting(true)
        setServerError(null)
        try {
            await onSubmit({
                ...values,
            name: values.name.trim(),
            origin: values.origin.trim(),
            description: values.description.trim(),
            price: Number(values.price),
            stock: Number(values.stock),
            })
        } catch (err) {
            setServerError(err.message)
            setSubmitting(false)
        }
    }

    const field = (name) => ({
        id: `${id}-${name}`,
        name,
        value: values[name],
        onChange: handleChange,
        'aria-invalid': Boolean(errors[name]),
        'aria-describedby': errors[name] ? `${id}-${name}-err` : undefined,
    })

    const err = (name) => errors[name] && (
        <span className="field__error" id={`${id}-${name}-err`}>{errors[name]}</span>
    )


    return (
        <form ref={formRef} className="form" onSubmit={handleSubmit} noValidate>
            <div className="form__fields">
                <div className="field">
                    <label htmlFor={`${id}-name`}>Coffee name</label>
                    <input ref={firstFieldRef} {...field('name')} />
                    {err('name')}
                </div>
                <div className="field">
                    <label htmlFor={`${id}-description`}>Description</label>
                    <textarea rows="2" {...field('description')}/>
                </div>
                <div className="field">
                    <label htmlFor={`${id}-origin`}>Origin</label>
                    <input {...field('origin')} />
                    {err('origin')}
                </div>
                <div className="field">
                    <label htmlFor={`${id}-price`}>Price (KES)</label>
                    <input type="number" min="1" step="1" inputMode="numeric" {...field('price')} />
                    {err('price')}
                </div>
                <div className="field-row">
                    <div className="field">
                        <label htmlFor={`${id}-roast`}>Roast</label>
                        <select {...field('roast')}>
                            {ROASTS.map((roast) => (
                                <option key={roast}>{roast}</option>
                            ))}
                        </select>
                    </div>
                    <div className="field">
                        <label htmlFor={`${id}-stock`}>Stock (bags)</label>
                        <input type="number" min="0" step="1" inputMode="numeric" {...field('stock')} />
                        {err('stock')}
                    </div>
                </div>
                <div className="field">
                    <label htmlFor={`${id}-image`}>Image URL (optional)</label>
                    <input type="url" {...field('image')} />
                </div>
            </div>

            {serverError && (<p className="status status--error" role="alert">Save failed: {serverError}</p>)}

            <div className="form__actions">
                {onCancel && (
                    <button type="button" className="btn btn--ghost" onClick={onCancel}>
                        Cancel
                    </button>
                )}
                <button type="submit" className="btn btn--primary" disabled={submitting}>
                    {submitting ? 'Saving...' : submitLabel}
                </button>
            </div>
        </form>
    )
}