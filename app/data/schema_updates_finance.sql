-- Update products table to include cost_price
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS cost_price DECIMAL(15,2) DEFAULT 0;

-- Update invoice_items table to include cost_price at the time of sale
ALTER TABLE invoice_items 
ADD COLUMN IF NOT EXISTS cost_price DECIMAL(15,2) DEFAULT 0;

-- Update invoices table to include due_date for cash flow projection
ALTER TABLE invoices 
ADD COLUMN IF NOT EXISTS due_date DATE;

-- Set default due_date for existing invoices as the invoice date
UPDATE invoices 
SET due_date = date 
WHERE due_date IS NULL;
