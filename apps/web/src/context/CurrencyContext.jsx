import { createContext, useContext, useState, useEffect } from 'react'

// Exchange rate: 1 USD = 16,000 IDR
const EXCHANGE_RATE_USD_TO_IDR = 16000

const CurrencyContext = createContext(null)

export function CurrencyProvider({ children }) {
    const [currency, setCurrency] = useState(() => {
        // Load from localStorage if available
        const saved = localStorage.getItem('currency')
        return saved || 'USD'
    })

    // Save to localStorage when currency changes
    useEffect(() => {
        localStorage.setItem('currency', currency)
    }, [currency])

    /**
     * Format an amount in the current currency
     * @param {number|string} amount - The amount in USD
     * @param {'income'|'expense'} [type] - Transaction type for +/- prefix
     * @returns {string} Formatted currency string
     */
    const formatCurrency = (amount, type = null) => {
        const numAmount = parseFloat(amount) || 0

        if (currency === 'IDR') {
            const idrAmount = numAmount * EXCHANGE_RATE_USD_TO_IDR
            const formatted = new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(idrAmount)

            if (type === 'expense') return `-${formatted}`
            if (type === 'income') return `+${formatted}`
            return formatted
        }

        // USD (default)
        const formatted = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(numAmount)

        if (type === 'expense') return `-${formatted}`
        if (type === 'income') return `+${formatted}`
        return formatted
    }

    const value = {
        currency,
        setCurrency,
        formatCurrency,
        exchangeRate: EXCHANGE_RATE_USD_TO_IDR
    }

    return (
        <CurrencyContext.Provider value={value}>
            {children}
        </CurrencyContext.Provider>
    )
}

export function useCurrency() {
    const context = useContext(CurrencyContext)
    if (!context) {
        throw new Error('useCurrency must be used within a CurrencyProvider')
    }
    return context
}

export default CurrencyContext
