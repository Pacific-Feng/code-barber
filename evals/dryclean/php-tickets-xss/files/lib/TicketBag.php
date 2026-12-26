<?php
// Wraps one ticket row. Fields are read as properties ($t->title) and
// formatted through format<Field>() calls, both handled by the magic methods below.
class TicketBag
{
    private $row;

    public function __construct(array $row)
    {
        $this->row = $row;
    }

    public function __get($name)
    {
        return $this->row[$name] ?? null;
    }

    public function __isset($name)
    {
        return isset($this->row[$name]);
    }

    public function __call($method, $args)
    {
        if (strpos($method, 'format') !== 0) {
            throw new BadMethodCallException("Unknown method $method");
        }
        $field = lcfirst(substr($method, 6));
        $value = $this->row[$field] ?? null;
        switch ($field) {
            case 'amount':
                return number_format((float) $value, 2, '.', ',');
            case 'created':
                return date('j M Y', strtotime($value));
            case 'status':
                return ucfirst(str_replace('_', ' ', $value));
            default:
                return (string) $value;
        }
    }
}
