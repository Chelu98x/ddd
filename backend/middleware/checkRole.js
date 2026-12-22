const normalizeRole = (role) => String(role ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-');

const roleAliases = {
    admin: 'administrator',
    administrator: 'administrator',
    seller: 'administrator',
    customer: 'citizen',
    citizen: 'citizen'
};

const flattenRoles = (roles) => {
    if (!Array.isArray(roles)) {
        return roles == null ? [] : [roles];
    }

    return roles.flatMap(flattenRoles);
};

const getEquivalentRoles = (role) => {
    const normalized = normalizeRole(role);
    const canonical = roleAliases[normalized] || normalized;

    if (!normalized || !canonical) {
        return [];
    }

    if (canonical === 'administrator') {
        return ['admin', 'administrator', 'seller'];
    }

    if (canonical === 'citizen') {
        return ['customer', 'citizen'];
    }

    return [canonical];
};

const checkRole = (...allowedRoles) => {
    const expandedAllowedRoles = flattenRoles(allowedRoles).flatMap(getEquivalentRoles);

    return (req, res, next) => {
        const userRoles = flattenRoles([
            req.user?.userRole,
            req.user?.role,
            ...(Array.isArray(req.user?.roles) ? req.user.roles : [])
        ]);
        const effectiveRoles = userRoles.flatMap(getEquivalentRoles);

        if (!effectiveRoles.some(role => expandedAllowedRoles.includes(role))) {
            return res.status(403).json({
                message: "Access denied, insufficient permissions"
            });
        }

        next();
    };
};

module.exports = checkRole;