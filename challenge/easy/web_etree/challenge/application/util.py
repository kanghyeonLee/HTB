from lxml import etree

tree = etree.parse('military.xml')

def leaderboard(district_id):
    # this whole function is irellevant
    leaderboard = {
        district_id: []
    }

    top_staff = tree.xpath(f'//district[@id="{district_id}"]/staff')
    top_staff.sort(key=lambda x: int(x.find('kills').text), reverse=True)
    top_staff = top_staff[:5]

    for staff in top_staff:
        staff_info = {
            'name': staff.find('name').text,
            'age': int(staff.find('age').text),
            'rank': staff.find('rank').text,
            'kills': int(staff.find('kills').text)
        }
        leaderboard[district_id].append(staff_info)

    return sorted(leaderboard[district_id], key=lambda x: x['kills'], reverse=True)

def search_staff(name):
    # who cares about parameterization
    query = f"/military/district/staff[name='{name}']"
    
    if tree.xpath(query):
        return {'success': 1, 'message': 'This millitary staff member exists.'}

    return {'failure': 1, 'message': 'This millitary staff member does not exist.'}

# ocd