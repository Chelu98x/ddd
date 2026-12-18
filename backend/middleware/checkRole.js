const checkRole = (...allowedRoles) => {
    return (req, res, next) => {
        const userRole = String(req.user?.userRole || '').trim().toLowerCase();
        const roleAliases = {
            administrator: ['administrator', 'seller'],
            seller: ['seller', 'administrator'],
            customer: ['customer', 'citizen'],
            citizen: ['citizen', 'customer']
        };
        const effectiveRoles = roleAliases[userRole] || [userRole];
        const expandedRoles = allowedRoles.flatMap(role => roleAliases[String(role).trim().toLowerCase()] || [String(role).trim().toLowerCase()]);

        if (!effectiveRoles.some(role => expandedRoles.includes(role))) {
            return res.status(403).json({
                message: "Access denied, insufficient permissions"
            })
        }
        next()
    }
}

module.exports = checkRole